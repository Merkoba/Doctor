module.exports.generate = function(options)
{
	let keyboard_events = ""
	let on_image_click = ""

	if(options.keyboard)
	{
		keyboard_events = `
			document.addEventListener("keydown", function(e)
			{
				if(e.key !== "Escape")
				{
					return
				}

				if(Doctor.modal_open)
				{
					Doctor.hide_modal()
					e.preventDefault()
					return
				}

				let active = document.activeElement
				let in_other_input = active
					&& active !== Doctor.edge_menu_search_input
					&& (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.tagName === "SELECT" || active.isContentEditable)

				if(in_other_input)
				{
					return
				}

				if(!Doctor.edge_menu_open)
				{
					Doctor.show_edge_menu()
				}

				else
				{
					Doctor.reset_or_hide_menu()
				}

				e.preventDefault()
			})
		`
	}

	else
	{
		keyboard_events = `
			document.addEventListener("keydown", function(e)
			{
				if(e.key !== "Escape")
				{
					return
				}

				if(Doctor.modal_open)
				{
					Doctor.hide_modal()
					e.preventDefault()
				}

				else if(Doctor.edge_menu_open)
				{
					Doctor.reset_or_hide_menu()
					e.preventDefault()
				}
			})
		`
	}

	if(options.modal)
	{
		on_image_click = `
			else if(el.tagName && el.tagName.toLowerCase() === "img" && !el.closest("a"))
			{
				Doctor.show_modal_image(el.currentSrc || el.src, el.alt || "")
			}
		`
	}

	let script = `<script>

		const Doctor = {}

		Doctor.check_scroll_delay = 80
		Doctor.scroll_offset = 56
		Doctor.edge_menu_item_selected = -1
		Doctor.edge_menu_items_filtered = []
		Doctor.edge_menu_open = false
		Doctor.modal_open = false
		Doctor.feedback_timers = {}

		Doctor.main = document.getElementById("doctor_main")
		Doctor.left_edge = document.getElementById("doctor_left_edge")
		Doctor.bottom_button = document.getElementById("doctor_bottom_button")
		Doctor.next_button = document.getElementById("doctor_next_button")
		Doctor.top_menu = document.getElementById("doctor_top_menu")
		Doctor.modal = document.getElementById("doctor_modal")
		Doctor.modal_inner = document.getElementById("doctor_modal_inner")
		Doctor.overlay = document.getElementById("doctor_overlay")
		Doctor.edge_menu = document.getElementById("doctor_edge_menu")
		Doctor.edge_backdrop = document.getElementById("doctor_edge_backdrop")
		Doctor.edge_menu_main = document.getElementById("doctor_edge_menu_main")
		Doctor.edge_menu_content_inner = document.getElementById("doctor_edge_menu_content_inner")
		Doctor.edge_menu_search_input = document.getElementById("doctor_edge_menu_search_input")
		Doctor.edge_menu_empty = document.getElementById("doctor_edge_menu_empty")
		Doctor.edge_menu_items = Array.from(document.querySelectorAll(".doctor_edge_menu_item"))
		Doctor.section_anchors = Array.from(document.querySelectorAll(".doctor_section_anchor"))

		Doctor.init = function()
		{
			Doctor.scroll_timer = (function()
			{
				let timer

				return function()
				{
					clearTimeout(timer)

					timer = setTimeout(function()
					{
						Doctor.check_scroll()
					}, Doctor.check_scroll_delay)
				}
			})()

			window.addEventListener("scroll", function()
			{
				Doctor.scroll_timer()
			}, {passive: true})

			window.addEventListener("resize", function()
			{
				Doctor.scroll_timer()
			}, {passive: true})

			if(Doctor.left_edge)
			{
				Doctor.left_edge.addEventListener("keydown", function(e)
				{
					if(e.key === "Enter" || e.key === " ")
					{
						e.preventDefault()
						Doctor.left_edge_click()
					}
				})
			}

			Doctor.edge_menu_items.forEach(function(el)
			{
				el.addEventListener("click", function()
				{
					Doctor.hide_edge_menu()
				})
			})

			Doctor.main.addEventListener("click", function(e)
			{
				let el = e.target
				let anchor_link = el.closest("a.doctor_section_anchor_link")
				let header_link = el.closest("a.section_header_anchor")

				if(anchor_link && anchor_link.dataset.sectionId)
				{
					Doctor.show_feedback(anchor_link.dataset.sectionId)
				}

				else if(header_link && header_link.dataset.sectionId)
				{
					Doctor.show_feedback(header_link.dataset.sectionId)
				}

				${on_image_click}

				if(Doctor.edge_menu_open)
				{
					Doctor.hide_edge_menu()
				}
			})

			Doctor.edge_menu_content_inner.addEventListener("click", function(e)
			{
				let anchor_link = e.target.closest("a.doctor_section_anchor_link")

				if(anchor_link && anchor_link.dataset.sectionId)
				{
					Doctor.show_feedback(anchor_link.dataset.sectionId)
				}
			})

			Doctor.top_menu.addEventListener("click", function()
			{
				if(Doctor.edge_menu_open)
				{
					Doctor.hide_edge_menu()
				}
			})

			Doctor.edge_menu_search_input.addEventListener("input", function()
			{
				Doctor.search(true)
			})

			Doctor.edge_menu_search_input.addEventListener("keydown", function(e)
			{
				Doctor.edge_menu_keyboard_handler(e)
			})

			${keyboard_events}

			Doctor.check_scroll()
			Doctor.search(false)
		}

		Doctor.reset_or_hide_menu = function()
		{
			if(Doctor.edge_menu_search_input.value.trim())
			{
				Doctor.reset_search()
			}

			else
			{
				Doctor.hide_edge_menu()
			}
		}

		Doctor.edge_menu_keyboard_handler = function(e)
		{
			if(e.key === "Escape")
			{
				e.stopPropagation()
				Doctor.reset_or_hide_menu()
				e.preventDefault()
			}

			else if(e.key === "Enter")
			{
				Doctor.go_to_selected_menu_item()
				e.preventDefault()
			}

			else if(e.key === "ArrowUp")
			{
				Doctor.menu_item_up()
				e.preventDefault()
			}

			else if(e.key === "ArrowDown")
			{
				Doctor.menu_item_down()
				e.preventDefault()
			}
		}

		Doctor.menu_item_up = function()
		{
			if(Doctor.edge_menu_item_selected <= 0)
			{
				return false
			}

			Doctor.edge_menu_clear_selected()
			Doctor.edge_menu_item_selected -= 1
			let item = Doctor.edge_menu_items_filtered[Doctor.edge_menu_item_selected]

			if(item)
			{
				item.classList.add("doctor_edge_menu_item_highlight")
				item.scrollIntoView({block: "nearest"})
			}
		}

		Doctor.menu_item_down = function()
		{
			if(Doctor.edge_menu_item_selected >= Doctor.edge_menu_items_filtered.length - 1)
			{
				return false
			}

			Doctor.edge_menu_clear_selected()
			Doctor.edge_menu_item_selected += 1
			let item = Doctor.edge_menu_items_filtered[Doctor.edge_menu_item_selected]

			if(item)
			{
				item.classList.add("doctor_edge_menu_item_highlight")
				item.scrollIntoView({block: "nearest"})
			}
		}

		Doctor.edge_menu_clear_selected = function()
		{
			for(let item of Doctor.edge_menu_items)
			{
				item.classList.remove("doctor_edge_menu_item_highlight")
			}
		}

		Doctor.go_to_selected_menu_item = function()
		{
			if(Doctor.edge_menu_item_selected < 0 || Doctor.edge_menu_item_selected >= Doctor.edge_menu_items_filtered.length)
			{
				return false
			}

			let item = Doctor.edge_menu_items_filtered[Doctor.edge_menu_item_selected]
			let section_id = item.dataset.sectionId
			let section = document.getElementById(section_id)

			if(!section)
			{
				return false
			}

			let anchor = section.querySelector(".doctor_section_anchor")

			if(anchor)
			{
				Doctor.scroll_to_element(anchor)
			}

			Doctor.show_feedback(section_id)
			Doctor.hide_edge_menu()
		}

		Doctor.reset_search = function()
		{
			Doctor.edge_menu_search_input.value = ""
			Doctor.search(false)
			Doctor.edge_menu_item_selected = -1
		}

		Doctor.search = function(highlight=true)
		{
			let lst = []
			let input = Doctor.edge_menu_search_input.value.toLowerCase().trim()

			for(let item of Doctor.edge_menu_items)
			{
				let section = document.getElementById(item.dataset.sectionId)
				let text = item.innerText.toLowerCase().trim()
				let text2 = section ? section.innerText.toLowerCase().trim() : ""

				if(!input || text.includes(input) || text2.includes(input))
				{
					item.style.display = ""
					lst.push(item)
				}

				else
				{
					item.style.display = "none"
				}
			}

			Doctor.edge_menu_items_filtered = lst
			Doctor.edge_menu_clear_selected()
			Doctor.edge_menu_item_selected = -1

			if(Doctor.edge_menu_empty)
			{
				Doctor.edge_menu_empty.style.display = (Doctor.edge_menu_items.length > 0 && lst.length === 0) ? "block" : "none"
			}

			if(highlight && input && Doctor.edge_menu_items_filtered.length > 0)
			{
				Doctor.edge_menu_item_selected = 0
				Doctor.edge_menu_items_filtered[0].classList.add("doctor_edge_menu_item_highlight")
			}
		}

		Doctor.get_scrollTop = function()
		{
			return window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0
		}

		Doctor.get_scrollHeight = function()
		{
			return document.documentElement.scrollHeight || document.body.scrollHeight || 0
		}

		Doctor.get_clientHeight = function()
		{
			return document.documentElement.clientHeight || document.body.clientHeight || 0
		}

		Doctor.get_anchor_target_y = function(anchor)
		{
			let rect = anchor.getBoundingClientRect()
			return Math.max(0, Math.round(rect.top + Doctor.get_scrollTop() - Doctor.scroll_offset))
		}

		Doctor.check_scroll = function()
		{
			let scrollTop = Math.round(Doctor.get_scrollTop())

			if(scrollTop > 20)
			{
				Doctor.show_top_menu()
				let scrollHeight = Math.round(Doctor.get_scrollHeight())
				let clientHeight = Math.round(Doctor.get_clientHeight())
				let diff = 4
				let at_bottom = scrollTop + clientHeight >= scrollHeight - diff

				if(at_bottom)
				{
					Doctor.bottom_button.classList.add("doctor_top_button_dimmed")
					Doctor.next_button.classList.add("doctor_top_button_dimmed")
				}

				else
				{
					Doctor.bottom_button.classList.remove("doctor_top_button_dimmed")

					if(Doctor.go_to_anchor(false, true))
					{
						Doctor.next_button.classList.remove("doctor_top_button_dimmed")
					}

					else
					{
						Doctor.next_button.classList.add("doctor_top_button_dimmed")
					}
				}
			}

			else
			{
				Doctor.hide_top_menu()
			}
		}

		Doctor.show_top_menu = function()
		{
			Doctor.top_menu.classList.add("doctor_top_menu_visible")
		}

		Doctor.hide_top_menu = function()
		{
			Doctor.top_menu.classList.remove("doctor_top_menu_visible")
		}

		Doctor.change_hash = function(hash=false)
		{
			let s = hash ? "#" + hash : ""

			try
			{
				history.replaceState({}, document.title, window.location.href.split("#")[0] + s)
			}

			catch(err)
			{
				// Ignore history restrictions in sandboxed or opaque origins.
			}
		}

		Doctor.go_to_top = function()
		{
			Doctor.hide_top_menu()

			window.scrollTo({
				top: 0,
				behavior: "smooth",
			})

			Doctor.change_hash()
		}

		Doctor.go_to_bottom = function()
		{
			Doctor.bottom_button.classList.add("doctor_top_button_dimmed")
			Doctor.next_button.classList.add("doctor_top_button_dimmed")

			window.scrollTo({
				top: Doctor.get_scrollHeight(),
				behavior: "smooth",
			})
		}

		Doctor.go_to_anchor = function(prev=true, check=false)
		{
			let scrollTop = Doctor.get_scrollTop()
			let threshold = 10
			let best = prev ? -Infinity : Infinity
			let el = false

			for(let anchor of Doctor.section_anchors)
			{
				let offset = Doctor.get_anchor_target_y(anchor)

				if(prev)
				{
					if(offset < scrollTop - threshold && offset > best)
					{
						best = offset
						el = anchor
					}
				}

				else
				{
					if(offset > scrollTop + threshold && offset < best)
					{
						best = offset
						el = anchor
					}
				}
			}

			if(check)
			{
				return Boolean(el)
			}

			if(!el)
			{
				if(prev)
				{
					Doctor.go_to_top()
				}
			}

			else
			{
				Doctor.scroll_to_element(el)
			}
		}

		Doctor.scroll_to_element = function(el)
		{
			let target_y = Doctor.get_anchor_target_y(el)

			window.scrollTo({
				top: target_y,
				behavior: "smooth",
			})

			let anchor_name = el.id || el.name

			if(anchor_name)
			{
				Doctor.change_hash(anchor_name)
			}
		}

		Doctor.left_edge_click = function()
		{
			if(Doctor.edge_menu_open)
			{
				Doctor.hide_edge_menu()
			}

			else
			{
				Doctor.show_edge_menu()
			}
		}

		Doctor.show_edge_menu = function()
		{
			Doctor.edge_menu.classList.add("doctor_edge_menu_open")

			if(Doctor.edge_backdrop)
			{
				Doctor.edge_backdrop.classList.add("doctor_edge_backdrop_open")
			}

			Doctor.edge_menu_open = true

			setTimeout(function()
			{
				Doctor.edge_menu_search_input.focus()
			}, 50)
		}

		Doctor.hide_edge_menu = function()
		{
			Doctor.edge_menu.classList.remove("doctor_edge_menu_open")

			if(Doctor.edge_backdrop)
			{
				Doctor.edge_backdrop.classList.remove("doctor_edge_backdrop_open")
			}

			Doctor.edge_menu_search_input.blur()
			Doctor.reset_search()
			Doctor.edge_menu_open = false
		}

		Doctor.show_modal_image = function(src, alt)
		{
			Doctor.modal_inner.textContent = ""
			let img = document.createElement("img")
			img.src = src
			img.alt = alt || ""
			Doctor.modal_inner.appendChild(img)
			Doctor.modal.style.display = "block"
			Doctor.overlay.style.display = "block"
			Doctor.modal_open = true
		}

		Doctor.show_modal = function(html)
		{
			Doctor.modal_inner.innerHTML = html
			Doctor.modal.style.display = "block"
			Doctor.overlay.style.display = "block"
			Doctor.modal_open = true
		}

		Doctor.hide_modal = function()
		{
			Doctor.modal.style.display = "none"
			Doctor.overlay.style.display = "none"
			Doctor.modal_inner.textContent = ""
			Doctor.modal_open = false
		}

		Doctor.show_feedback = function(id)
		{
			let section = document.getElementById(id)

			if(!section)
			{
				return
			}

			let feedback = section.querySelector(".doctor_section_feedback")

			if(!feedback)
			{
				return
			}

			if(Doctor.feedback_timers[id])
			{
				clearInterval(Doctor.feedback_timers[id])
			}

			let n = 0

			Doctor.feedback_timers[id] = setInterval(function()
			{
				if(n % 2 === 0)
				{
					feedback.style.visibility = "visible"
				}

				else
				{
					feedback.style.visibility = "hidden"
				}

				n += 1

				if(n > 11)
				{
					clearInterval(Doctor.feedback_timers[id])
					delete Doctor.feedback_timers[id]
					feedback.style.visibility = "hidden"
				}
			}, 120)
		}

		if(document.readyState === "loading")
		{
			document.addEventListener("DOMContentLoaded", Doctor.init)
		}

		else
		{
			Doctor.init()
		}

	</script>`

	return script
}
