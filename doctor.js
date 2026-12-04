#! /usr/bin/env node

const pkg = require("./package.json")

const doctor_version = pkg.version
const doctor_site_url = pkg.homepage

const DoctorJavascript = require("./DoctorJavascript")
const DoctorCSS = require("./DoctorCSS")

const fs = require("fs")
const path = require("path")
const cheerio = require("cheerio")

const known_doc_types = [
	"header",
	"description",
	"section",
	"style",
	"script",
	"head",
	"title",
	"theme",
	"favicon",
	"keyboard",
	"modal",
	"footer",
]

function init()
{
	const time_start = Date.now()
	const file_path = process.argv[2]
	const output_path = process.argv[3]

	if(file_path === "--version" || file_path === "-v")
	{
		console.info(`Doctor ${doctor_version}`)
		return true
	}

	if(file_path === "--help" || file_path === "-h")
	{
		show_usage()
		return true
	}

	show_intro()

	if(!file_path)
	{
		print_error("No input file specified.")
		show_usage()
		process.exitCode = 1
		return false
	}

	let file_content

	try
	{
		file_content = fs.readFileSync(file_path, "utf-8")
	}

	catch(err)
	{
		print_error("There was a problem loading that file. Check that the path is correct.")
		process.exitCode = 1
		return false
	}

	let html = build_html(file_content)

	if(!html)
	{
		process.exitCode = 1
		return false
	}

	let saved = create_file(html, file_path, output_path)

	if(!saved)
	{
		process.exitCode = 1
		return false
	}

	show_duration(time_start)
	return true
}

function build_html(file_content)
{
	let parsed = do_safe_parses(file_content)

	if(!parsed)
	{
		return ""
	}

	let objects = get_elements(parsed)
	return generate_html(objects)
}

function get_elements(fcontent)
{
	const objects = []
	const $ = cheerio.load(fcontent)

	$("xcodex").each(function()
	{
		if($(this).parents("xcodex").length > 0)
		{
			return true
		}

		let raw_html = $(this).html() || ""
		raw_html = raw_html.replace(/</g, "&lt;").replace(/>/g, "&gt;")
		let fixed = fix_code_sample(raw_html)
		let is_block = fixed.includes("\n") || (starts_on_own_line(this) && ends_on_own_line(this))
		let h = dummy_space(fixed)
		let ns

		if(is_block)
		{
			ns = `<div class='doctor_code_sample doctor_code_block'><pre><code>${h}</code></pre></div>`
		}

		else
		{
			ns = `<code class='doctor_code_sample doctor_code_inline'>${h}</code>`
		}

		$(this).replaceWith(ns)
	})

	const elements = $("doc")

	elements.each(function()
	{
		let attributes = $(this).attr() || {}
		let type = get_doc_type(attributes)
		let content

		if(type === "description" || type === "section")
		{
			content = ($(this).html() || "").trim()
			content = clean_string2(replace_linebreaks(content))
			content = clean_block_linebreaks(content)
		}

		else
		{
			content = $(this).text().trim()
		}

		content = dummy_space(content, false)

		if(!type || !content)
		{
			return true
		}

		objects.push({type: type, content: content, attributes: attributes})
	})

	return objects
}

function get_doc_type(attributes)
{
	for(let key of Object.keys(attributes))
	{
		if(known_doc_types.includes(key))
		{
			return key
		}
	}

	return Object.keys(attributes)[0]
}

function generate_html(objects)
{
	let header = ""
	let description = ""
	let style = ""
	let script = ""
	let head = ""
	let title = ""
	let theme = "#757593"
	let sections = []
	let sections_menu_html = ""
	let sections_html = ""
	let edge_sections_menu = ""
	let favicon = ""
	let keyboard = true
	let modal = true
	let footer = ""

	for(let obj of objects)
	{
		if(obj.type === "header")
		{
			header = obj.content
		}

		else if(obj.type === "description")
		{
			description = obj.content
		}

		else if(obj.type === "section")
		{
			sections.push(obj)
		}

		else if(obj.type === "style")
		{
			style = obj.content
		}

		else if(obj.type === "script")
		{
			script = obj.content
		}

		else if(obj.type === "head")
		{
			head = obj.content
		}

		else if(obj.type === "title")
		{
			title = obj.content
		}

		else if(obj.type === "theme")
		{
			theme = sanitize_css_value(obj.content, "#757593")
		}

		else if(obj.type === "favicon")
		{
			favicon = obj.content
		}

		else if(obj.type === "keyboard")
		{
			keyboard = parse_bool(obj.content, true)
		}

		else if(obj.type === "modal")
		{
			modal = parse_bool(obj.content, true)
		}

		else if(obj.type === "footer")
		{
			footer = obj.content
		}
	}

	if(!title && header)
	{
		title = header
	}

	let safe_title = escape_html(title)
	let safe_header = escape_html(header)

	if(sections.length > 0)
	{
		let cnames = []
		let section_num = 0

		for(let section of sections)
		{
			section_num += 1
			let raw_name = section.attributes.name

			if(!raw_name || !raw_name.trim())
			{
				raw_name = `Section ${section_num}`
			}

			let safe_name = escape_html(raw_name.trim())
			let base_cname = make_section_slug(raw_name)
			let cname = base_cname

			if(cnames.includes(cname))
			{
				let n = 2

				while(cnames.includes(`${base_cname}${n}`))
				{
					n += 1
				}

				cname = `${base_cname}${n}`
			}

			cnames.push(cname)

			let section_id = `doctor_section_id_${cname}`

			sections_menu_html += `<a href="#${cname}" class='doctor_section_anchor_link doctor_sections_menu_item' data-section-id='${section_id}'>${safe_name}</a>`
			edge_sections_menu += `<a data-section-id='${section_id}' class='doctor_edge_menu_item doctor_section_anchor_link' href='#${cname}'>${safe_name}</a>`

			sections_html += `
			<div class='doctor_section' id='${section_id}'>

				<hr class='doctor_section_separator'>

				<a id="${cname}" name="${cname}" class='doctor_section_anchor'></a>

				<div class='doctor_section_header_container'>
					<a href="#${cname}" class='section_header_anchor' data-section-id='${section_id}'>
						<h2 class='doctor_section_header'>${safe_name}</h2>
					</a>
					<span class='doctor_section_feedback' aria-hidden='true'>*</span>
				</div>

				<div class='doctor_section_content_container'>
					${section.content}
				</div>

			</div>
			`
		}
	}

	if(!favicon)
	{
		favicon = "data:image/x-icon;base64,AAABAAEAEBAQAAEABAAoAQAAFgAAACgAAAAQAAAAIAAAAAEABAAAAAAAgAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAqKi1ADIycwBZWb4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACIiIiIAAAAAEREREgAAAAARERESAAAAABMzMxIAAAAAEzMzEgAAAAARERESAAAAABERERIAAAAAIiIiIgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//wAA//8AAP//AAD//wAA8A8AAPAPAADwDwAA8A8AAPAPAADwDwAA8A8AAPAPAAD//wAA//8AAP//AAD//wAA"
	}

	let safe_favicon = escape_html(favicon)
	let footer_html = ""

	if(footer)
	{
		footer_html = `<footer id='doctor_footer'>${footer}</footer>`
	}

	let custom_style_html = ""

	if(style)
	{
		let safe_style = style.replace(/<\/style/gi, "<\\/style")
		custom_style_html = `<style>\n${safe_style}\n</style>`
	}

	let custom_script_html = ""

	if(script)
	{
		let safe_script = script.replace(/<\/script/gi, "<\\/script")
		custom_script_html = `<script>\n${safe_script}\n</script>`
	}

	let main_header_html = ""

	if(safe_header)
	{
		main_header_html = `<h1 id='doctor_main_header' class='doctor_action doctor_pointer' onclick='Doctor.change_hash()'>${safe_header}</h1>`
	}

	let description_html = ""

	if(description)
	{
		description_html = `<div id='doctor_description'>${description}</div>`
	}

	let sections_menu_block = ""

	if(sections_menu_html)
	{
		sections_menu_block = `
					<nav class='doctor_sections_menu' aria-label='Table of contents'>
						${sections_menu_html}
					</nav>
		`
	}

	let edge_header_html = ""

	if(safe_header)
	{
		edge_header_html = `<h2 id='doctor_edge_menu_header' class='doctor_action' onclick="Doctor.go_to_top();Doctor.hide_edge_menu()">${safe_header}</h2>`
	}

	let s = `<!doctype html>

<!-- Code generated by Doctor ${doctor_version} -->
<!-- ${doctor_site_url} -->

<html lang="en">

<head>

	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>${safe_title}</title>
	<link rel='shortcut icon' href='${safe_favicon}' type='image/x-icon'>

	${DoctorCSS.generate({theme: theme, modal: modal})}

	${custom_style_html}

	${head}

</head>

<body>

	<div id='doctor_rows'>

		<nav id='doctor_top_menu' class='doctor_unselectable' aria-label='Document navigation'>
			<button type='button' id='doctor_prev_button' class='doctor_action doctor_top_button_item' onclick='Doctor.go_to_anchor()'>Prev</button>
			<button type='button' id='doctor_top_button' class='doctor_action doctor_top_button_item' onclick='Doctor.go_to_top()'>Top</button>
			<button type='button' id='doctor_bottom_button' class='doctor_action doctor_top_button_item' onclick='Doctor.go_to_bottom()'>Bottom</button>
			<button type='button' id='doctor_next_button' class='doctor_action doctor_top_button_item' onclick='Doctor.go_to_anchor(false)'>Next</button>
		</nav>

		<div id='doctor_left_edge' role='button' tabindex='0' aria-label='Open navigation menu' title='Open menu${keyboard ? " (Esc)" : ""}' onclick='Doctor.left_edge_click()'>
			<div id='doctor_left_edge_icon' aria-hidden='true'>
				<svg viewBox='0 0 24 24' width='22' height='22' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'>
					<line x1='4' y1='7' x2='20' y2='7'></line>
					<line x1='4' y1='12' x2='20' y2='12'></line>
					<line x1='4' y1='17' x2='20' y2='17'></line>
				</svg>
			</div>
		</div>

		<div id='doctor_edge_backdrop' onclick='Doctor.hide_edge_menu()'></div>

		<div id='doctor_overlay' onclick='Doctor.hide_modal()'></div>

		<div id='doctor_modal' role='dialog' aria-modal='true' onclick='Doctor.hide_modal()'>
			<button type='button' id='doctor_modal_close' aria-label='Close modal' onclick='event.stopPropagation();Doctor.hide_modal()'>&times;</button>
			<div id='doctor_modal_inner'></div>
		</div>

		<aside id='doctor_edge_menu' aria-label='Section menu'>
			<div id='doctor_edge_menu_main' class='doctor_unselectable'>
				<div id='doctor_edge_menu_columns'>
					<div id='doctor_edge_menu_close_container'>
						<button type='button' id='doctor_edge_menu_close' class='doctor_action' onclick='Doctor.hide_edge_menu()'>Close</button>
					</div>
					<div id='doctor_edge_menu_top'>
						${edge_header_html}
						<input id='doctor_edge_menu_search_input' type='text' placeholder='Search sections...' autocomplete='off' aria-label='Search sections'>
					</div>
					<div id='doctor_edge_menu_content'>
						<div id='doctor_edge_menu_content_inner'>
							${edge_sections_menu}
							<div id='doctor_edge_menu_empty'>No matching sections</div>
						</div>
					</div>
					<div id='doctor_about_container'>
						<a id='doctor_about' target='_blank' rel='noopener noreferrer' href='${doctor_site_url}'>Doctor ${doctor_version}</a>
					</div>
				</div>
			</div>
		</aside>

		<div id='doctor_main_container'>

			<main id='doctor_main'>

				${main_header_html}

				${description_html}

				${sections_menu_block}

				<div id='doctor_sections'>
					${sections_html}
				</div>

			</main>

			${footer_html}

		</div>

	</div>

	${DoctorJavascript.generate({keyboard: keyboard, modal: modal})}

	${custom_script_html}

</body>

</html>
`

	return s
}

function create_file(html, file_path, output_path)
{
	let file_name

	if(output_path)
	{
		file_name = output_path
	}

	else
	{
		file_name = path.join(path.dirname(file_path), "index.html")
	}

	try
	{
		fs.writeFileSync(file_name, html, "utf-8")
	}

	catch(err)
	{
		print_error(`Could not write output file (${file_name}): ${err.message}`)
		return false
	}

	print_success(`Output file saved in: ${file_name}`)
	return true
}

function escape_html(s)
{
	return String(s)
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;")
}

function sanitize_css_value(value, fallback)
{
	let cleaned = value.replace(/[;{}\n\r<>]/g, "").trim()
	return cleaned || fallback
}

function parse_bool(value, fallback)
{
	let normalized = String(value).trim().toLowerCase()

	if(normalized === "true" || normalized === "1" || normalized === "yes")
	{
		return true
	}

	if(normalized === "false" || normalized === "0" || normalized === "no")
	{
		return false
	}

	return fallback
}

function make_section_slug(name)
{
	let slug = clean_string(name).toLowerCase()
	slug = slug.replace(/['"<>&?#%\\\/`]/g, "")
	slug = encodeURIComponent(slug).replace(/%/g, "_")

	if(!slug)
	{
		slug = "section"
	}

	return slug
}

function replace_linebreaks(s)
{
	// Normalize indentation around newlines and allow at most one empty line between content.
	s = s.replace(/[ \t]*\n[ \t]*/g, "\n")
	s = s.replace(/\n{3,}/g, "\n\n")
	return s.replace(/\n/g, "<br>")
}

function starts_on_own_line(node)
{
	let prev = node.prev

	while(prev)
	{
		if(prev.type === "text")
		{
			if(prev.data.includes("\n"))
			{
				return /\n[ \t]*$/.test(prev.data)
			}

			if(/^[ \t]*$/.test(prev.data))
			{
				prev = prev.prev
				continue
			}

			return false
		}

		return prev.name === "br" || prev.name === "div" || prev.name === "p" || prev.name === "hr"
	}

	return true
}

function ends_on_own_line(node)
{
	let next = node.next

	while(next)
	{
		if(next.type === "text")
		{
			if(next.data.includes("\n"))
			{
				return /^[ \t]*\n/.test(next.data)
			}

			if(/^[ \t]*$/.test(next.data))
			{
				next = next.next
				continue
			}

			return false
		}

		return next.name === "br" || next.name === "div" || next.name === "p" || next.name === "hr"
	}

	return true
}

function clean_block_linebreaks(s)
{
	// Remove redundant <br> directly adjacent to multi-line code blocks so vertical spacing stays even.
	return s
		.replace(/(?:<br>\s*)+(<div class="doctor_code_sample doctor_code_block">)/g, "$1")
		.replace(/(<div class="doctor_code_sample doctor_code_block"><pre><code>[\s\S]*?<\/code><\/pre><\/div>)(?:\s*<br>)+/g, "$1")
}

function clean_string(s)
{
	return s.replace(/\s+/g, "").trim()
}

function clean_string2(s)
{
	return s.replace(/\s+/g, " ").trim()
}

function dummy_space(s, add=true)
{
	if(add)
	{
		return s.replace(/\n/g, "[x[docnewline]x]").replace(/\s/g, "[x[docspace]x]")
	}

	else
	{
		return s.replace(/\[x\[docnewline\]x\]/g, "\n").replace(/\[x\[docspace\]x\]/g, " ")
	}
}

function fix_code_sample(s)
{
	s = s.replace(/\t/g, "    ")
	let lines = s.split("\n")
	let min
	let ns = []

	for(let line of lines)
	{
		let line2 = line.replace(/^\s*$/, "[x[docempty]x]")

		if(line.trim())
		{
			let i = line.search(/\S/)

			if(min === undefined || i < min)
			{
				min = i
			}
		}

		ns.push(line2)
	}

	s = ns.join("\n")

	if(min > 0)
	{
		let rep = new RegExp(`^ {${min}}`)
		lines = s.split("\n")
		ns = []

		for(let line of lines)
		{
			ns.push(line.replace(rep, ""))
		}

		s = ns.join("\n")
	}

	s = s.replace(/\[x\[docempty\]x\]/g, "")
	// Trim only empty leading/trailing lines so relative indentation on the first line is preserved.
	s = s.replace(/^\n+/, "").replace(/\n+$/, "")
	return s
}

// Escape raw angle brackets inside a tag pair (e.g. <xcodex>...</xcodex>)
// so Cheerio treats the inner content as literal text without mangling tags.
function safe_parse_file_content(chars, s1, s2)
{
	let open_tag = `<${s1}>`
	let close_tag = `</${s2}>`
	let escaped_open = `&lt;${s1}&gt;`
	let escaped_close = `&lt;/${s2}&gt;`
	let len_open = open_tag.length
	let len_close = close_tag.length
	let out = []
	let i = 0
	let depth = 0

	while(i < chars.length)
	{
		if(depth === 0)
		{
			let idx = chars.indexOf(open_tag, i)

			if(idx === -1)
			{
				out.push(chars.slice(i))
				break
			}

			out.push(chars.slice(i, idx + len_open))
			i = idx + len_open
			depth = 1
		}

		else
		{
			let lt = chars.indexOf("<", i)
			let gt = chars.indexOf(">", i)

			if(lt === -1 && gt === -1)
			{
				out.push(chars.slice(i))
				break
			}

			if(gt !== -1 && (lt === -1 || gt < lt))
			{
				out.push(chars.slice(i, gt), "&gt;")
				i = gt + 1
			}

			else if(chars.startsWith(open_tag, lt))
			{
				out.push(chars.slice(i, lt), escaped_open)
				depth += 1
				i = lt + len_open
			}

			else if(chars.startsWith(close_tag, lt))
			{
				depth -= 1

				if(depth === 0)
				{
					out.push(chars.slice(i, lt), close_tag)
				}

				else
				{
					out.push(chars.slice(i, lt), escaped_close)
				}

				i = lt + len_close
			}

			else
			{
				out.push(chars.slice(i, lt), "&lt;")
				i = lt + 1
			}
		}
	}

	return out.join("")
}

function show_duration(time_start)
{
	let duration = Date.now() - time_start
	print_success(`Operation completed in ${duration} ms`)
}

function do_safe_parses(fc)
{
	fc = fc.replace(/\r\n?/g, "\n")
	fc = safe_parse_file_content(fc, "xcodex", "xcodex")
	fc = safe_parse_file_content(fc, "doc head", "doc")
	fc = safe_parse_file_content(fc, "doc footer", "doc")
	fc = safe_parse_file_content(fc, "doc style", "doc")
	fc = safe_parse_file_content(fc, "doc script", "doc")
	return fc
}

function show_usage()
{
	console.info("Usage: doctormake <input.xml> [output.html]")
}

function print_error(s)
{
	console.error("\x1b[31m%s\x1b[0m", s)
}

function print_success(s)
{
	console.info("\x1b[36m%s\x1b[0m", s)
}

function show_intro()
{
	console.info(`Running Doctor ${doctor_version}`)
}

if(require.main === module)
{
	init()
}

module.exports = {
	build_html,
	do_safe_parses,
	safe_parse_file_content,
	fix_code_sample,
	make_section_slug,
	parse_bool,
}
