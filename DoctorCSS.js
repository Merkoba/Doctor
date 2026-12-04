module.exports.generate = function(options)
{
	let image_cursor = options.modal ? "cursor: zoom-in;" : ""

	let style = `<style>

		:root
		{
			--fcolor: #1f2328;
			--muted-color: #57606a;
			--wcolor: rgba(255, 255, 255, 0.94);
			--tcolor: ${options.theme};
			--border-color: rgba(0, 0, 0, 0.1);
			--code-bg: #f6f8fa;
		}

		html, body
		{
			font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Helvetica Neue", sans-serif;
			padding: 0;
			margin: 0;
			font-size: 16.5px;
			line-height: 1.65;
			background-color: #ffffff;
			color: var(--fcolor);
			scroll-behavior: smooth;
			width: 100%;
			min-height: 100%;
			-webkit-font-smoothing: antialiased;
		}

		body
		{
			min-height: 100vh;
		}

		#doctor_rows
		{
			display: flex;
			flex-direction: row;
			min-height: 100vh;
			width: 100%;
		}

		#doctor_main_container
		{
			display: flex;
			flex-direction: column;
			flex: 1 1 auto;
			min-width: 0;
			min-height: 100vh;
		}

		#doctor_main
		{
			flex: 1 0 auto;
			width: 100%;
			max-width: 54rem;
			margin: 0 auto;
			padding: 2.25rem 2.5rem 4.5rem;
			box-sizing: border-box;
			background-color: #ffffff;
			color: var(--fcolor);
			overflow-wrap: break-word;
		}

		#doctor_description
		{
			color: var(--muted-color);
			margin-bottom: 1.25rem;
		}

		#doctor_footer
		{
			background-color: var(--tcolor);
			color: var(--wcolor);
			text-align: center;
			flex: 0 0 auto;
			display: flex;
			align-items: center;
			justify-content: center;
			min-height: 2.75rem;
			padding: 0.65rem 1.5rem;
			box-sizing: border-box;
			font-size: 0.92rem;
		}

		#doctor_footer a
		{
			color: var(--wcolor);
			text-decoration: underline;
		}

		#doctor_left_edge
		{
			background-color: var(--tcolor);
			color: var(--wcolor);
			flex: 0 0 3.5rem;
			width: 3.5rem;
			min-height: 100%;
			cursor: pointer;
			position: relative;
			display: flex;
			justify-content: center;
			transition: filter 180ms ease;
		}

		#doctor_left_edge:hover, #doctor_left_edge:focus-visible
		{
			filter: brightness(1.08);
			outline: none;
		}

		#doctor_left_edge_icon
		{
			position: sticky;
			top: 1.25rem;
			height: 2.25rem;
			width: 2.25rem;
			display: flex;
			align-items: center;
			justify-content: center;
			border-radius: 6px;
			opacity: 0.85;
			transition: opacity 180ms ease, background-color 180ms ease;
		}

		#doctor_left_edge:hover #doctor_left_edge_icon
		{
			opacity: 1;
			background-color: rgba(255, 255, 255, 0.14);
		}

		h1, h2
		{
			letter-spacing: 0.02em;
			line-height: 1.25;
			padding: 0;
			margin: 0;
		}

		h1
		{
			font-size: 2.15rem;
			font-weight: 700;
			padding-bottom: 0.75rem;
		}

		h2
		{
			font-size: 1.45rem;
			font-weight: 600;
		}

		.doctor_sections_menu
		{
			display: flex;
			flex-wrap: wrap;
			gap: 0.5rem;
			margin-top: 1.25rem;
			margin-bottom: 0.5rem;
		}

		a.doctor_sections_menu_item:link, a.doctor_sections_menu_item:visited
		{
			display: inline-block;
			padding: 0.28rem 0.75rem;
			border-radius: 999px;
			font-size: 0.9rem;
			font-weight: 500;
			color: var(--tcolor);
			background-color: rgba(0, 0, 0, 0.035);
			border: 1px solid rgba(0, 0, 0, 0.09);
			transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease;
		}

		a.doctor_sections_menu_item:hover
		{
			background-color: var(--tcolor);
			border-color: var(--tcolor);
			color: var(--wcolor);
			text-shadow: none;
		}

		.doctor_section_separator
		{
			margin-top: 2.5rem;
			margin-bottom: 1.75rem;
			border: 0;
			height: 0;
			border-top: 1px solid var(--border-color);
		}

		a:link, a:visited
		{
			color: var(--tcolor);
			text-decoration: none;
			transition: opacity 160ms ease, text-shadow 250ms ease;
		}

		a:hover
		{
			text-decoration: underline;
		}

		a.section_header_anchor:link, a.section_header_anchor:visited, a.section_header_anchor:hover
		{
			color: inherit;
			text-decoration: none;
		}

		.section_header_anchor::after
		{
			content: "#";
			margin-left: 0.45rem;
			color: var(--tcolor);
			font-weight: 400;
			font-size: 1.25rem;
			opacity: 0;
			transition: opacity 160ms ease;
		}

		.section_header_anchor:hover::after
		{
			opacity: 0.65;
		}

		img
		{
			max-width: 100%;
			height: auto;
			border-radius: 4px;
		}

		#doctor_main img
		{
			${image_cursor}
		}

		#doctor_main a img
		{
			cursor: pointer;
		}

		#doctor_top_menu
		{
			position: fixed;
			left: 50%;
			transform: translate(-50%, -8px);
			top: 0;
			z-index: 100;
			display: flex;
			flex-direction: row;
			align-items: center;
			opacity: 0;
			pointer-events: none;
			background-color: rgba(255, 255, 255, 0.94);
			backdrop-filter: blur(8px);
			color: var(--fcolor);
			border: 1px solid rgba(0, 0, 0, 0.12);
			border-top: 0;
			border-radius: 0 0 10px 10px;
			box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
			overflow: hidden;
			transition: opacity 220ms ease, transform 220ms ease;
		}

		#doctor_top_menu.doctor_top_menu_visible
		{
			opacity: 1;
			pointer-events: auto;
			transform: translate(-50%, 0);
		}

		.doctor_top_button_item
		{
			background: transparent;
			border: 0;
			margin: 0;
			font: inherit;
			font-size: 0.88rem;
			font-weight: 500;
			color: var(--fcolor);
			padding: 0.5rem 0.95rem;
			cursor: pointer;
			transition: background-color 150ms ease, color 150ms ease, opacity 150ms ease;
		}

		.doctor_top_button_item + .doctor_top_button_item
		{
			border-left: 1px solid rgba(0, 0, 0, 0.09);
		}

		.doctor_top_button_item:hover:not(.doctor_top_button_dimmed)
		{
			background-color: rgba(0, 0, 0, 0.04);
			color: var(--tcolor);
			text-shadow: none;
		}

		.doctor_top_button_dimmed
		{
			opacity: 0.38;
			cursor: default;
		}

		.doctor_unselectable
		{
			-webkit-touch-callout: none;
			-webkit-user-select: none;
			-moz-user-select: none;
			-ms-user-select: none;
			user-select: none;
		}

		.doctor_code_sample
		{
			font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
			background-color: var(--code-bg);
			border: 1px solid rgba(0, 0, 0, 0.09);
			border-radius: 6px;
			font-size: 0.88em;
			color: #24292f;
		}

		.doctor_code_inline
		{
			display: inline-block;
			padding: 0.06em 0.42em;
			max-width: 100%;
			overflow-x: auto;
			vertical-align: middle;
			line-height: 1.45;
			box-sizing: border-box;
		}

		.doctor_code_block
		{
			display: block;
			margin: 1.15rem 0;
			padding: 0.95rem 1.2rem;
			overflow-x: auto;
			max-width: 100%;
			box-sizing: border-box;
			line-height: 1.55;
		}

		.doctor_code_block pre
		{
			margin: 0;
			font-family: inherit;
		}

		.doctor_code_block code
		{
			font-family: inherit;
		}

		.doctor_section
		{
			padding-top: 0.25rem;
		}

		.doctor_section_header_container
		{
			display: flex;
			flex-direction: row;
			align-items: baseline;
			gap: 0.65rem;
			margin-bottom: 0.9rem;
		}

		.doctor_section_header, #doctor_main_header
		{
			display: inline-block;
		}

		.doctor_section_feedback
		{
			display: inline-block;
			visibility: hidden;
			color: var(--tcolor);
			font-size: 1.4rem;
			font-weight: 700;
			line-height: 1;
		}

		.doctor_section_anchor
		{
			display: block;
			scroll-margin-top: 4rem;
		}

		#doctor_edge_backdrop
		{
			position: fixed;
			inset: 0;
			background-color: rgba(0, 0, 0, 0.35);
			opacity: 0;
			pointer-events: none;
			transition: opacity 240ms ease;
			z-index: 998;
		}

		#doctor_edge_backdrop.doctor_edge_backdrop_open
		{
			opacity: 1;
			pointer-events: auto;
		}

		#doctor_edge_menu
		{
			position: fixed;
			top: 0;
			left: 0;
			width: min(22rem, 100vw);
			height: 100%;
			background-color: var(--tcolor);
			transform: translateX(-100%);
			transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease;
			z-index: 999;
			box-sizing: border-box;
		}

		#doctor_edge_menu.doctor_edge_menu_open
		{
			transform: translateX(0);
			box-shadow: 4px 0 28px rgba(0, 0, 0, 0.26);
		}

		#doctor_edge_menu_main
		{
			visibility: hidden;
			opacity: 0;
			transition: opacity 240ms ease, visibility 240ms ease;
			display: flex;
			height: 100%;
			width: 100%;
		}

		#doctor_edge_menu.doctor_edge_menu_open #doctor_edge_menu_main
		{
			visibility: visible;
			opacity: 1;
		}

		#doctor_edge_menu_columns
		{
			display: flex;
			flex-direction: column;
			width: 100%;
			height: 100%;
			padding: 0.75rem 1.25rem 0.9rem;
			box-sizing: border-box;
		}

		#doctor_edge_menu_close_container
		{
			display: flex;
			justify-content: flex-end;
			flex: 0 0 auto;
			margin-bottom: 0.25rem;
		}

		#doctor_edge_menu_close
		{
			background: transparent;
			border: 0;
			font: inherit;
			color: var(--wcolor);
			padding: 0.35rem 0.65rem;
			font-size: 0.95rem;
			border-radius: 6px;
			cursor: pointer;
			transition: background-color 150ms ease;
		}

		#doctor_edge_menu_close:hover
		{
			background-color: rgba(255, 255, 255, 0.16);
			text-shadow: none;
		}

		#doctor_edge_menu_top
		{
			flex: 0 0 auto;
			display: flex;
			flex-direction: column;
			align-items: center;
			width: 100%;
			margin-bottom: 0.85rem;
		}

		#doctor_edge_menu_header
		{
			color: var(--wcolor);
			cursor: pointer;
			text-align: center;
			padding-bottom: 0.85rem;
			font-size: 1.45rem;
		}

		#doctor_edge_menu_search_input
		{
			font: inherit;
			font-size: 0.95rem;
			padding: 0.45rem 0.8rem;
			width: 100%;
			max-width: 18rem;
			box-sizing: border-box;
			color: var(--fcolor);
			background-color: rgba(255, 255, 255, 0.96);
			border: 1px solid rgba(255, 255, 255, 0.35);
			border-radius: 8px;
			outline: none;
			transition: box-shadow 150ms ease, background-color 150ms ease;
		}

		#doctor_edge_menu_search_input:focus
		{
			background-color: #ffffff;
			box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.28);
		}

		#doctor_edge_menu_content
		{
			flex: 1 1 auto;
			width: 100%;
			overflow-y: auto;
			padding: 0.25rem 0;
		}

		#doctor_edge_menu_content_inner
		{
			display: flex;
			flex-direction: column;
			align-items: stretch;
			justify-content: flex-start;
			gap: 0.2rem;
		}

		a.doctor_edge_menu_item:link, a.doctor_edge_menu_item:visited
		{
			display: block;
			color: var(--wcolor);
			font-size: 1rem;
			padding: 0.55rem 0.9rem;
			border-radius: 6px;
			text-align: left;
			text-decoration: none;
			transition: background-color 150ms ease;
		}

		a.doctor_edge_menu_item:hover
		{
			background-color: rgba(255, 255, 255, 0.14);
			text-decoration: none;
		}

		.doctor_edge_menu_item_highlight
		{
			background-color: rgba(255, 255, 255, 0.24) !important;
			font-weight: 600;
		}

		#doctor_edge_menu_empty
		{
			display: none;
			color: rgba(255, 255, 255, 0.72);
			font-size: 0.92rem;
			text-align: center;
			padding: 1.25rem 0.5rem;
		}

		#doctor_about_container
		{
			flex: 0 0 auto;
			text-align: center;
			padding-top: 0.75rem;
			border-top: 1px solid rgba(255, 255, 255, 0.16);
		}

		#doctor_about
		{
			font-size: 0.78rem;
			color: rgba(255, 255, 255, 0.78);
			cursor: pointer;
			text-decoration: none;
		}

		#doctor_about:hover
		{
			color: #ffffff;
			text-decoration: underline;
		}

		.doctor_action
		{
			transition: text-shadow 250ms ease, opacity 180ms ease;
		}

		.doctor_action:hover
		{
			text-shadow: 0 0 0.75em currentColor;
		}

		#doctor_overlay
		{
			position: fixed;
			inset: 0;
			background-color: rgba(0, 0, 0, 0.82);
			z-index: 9999;
			display: none;
			cursor: pointer;
		}

		#doctor_modal
		{
			position: fixed;
			inset: 0;
			padding: 2rem;
			box-sizing: border-box;
			background-color: transparent;
			z-index: 99999;
			display: none;
			cursor: pointer;
		}

		#doctor_modal_close
		{
			position: fixed;
			top: 0.85rem;
			right: 1.15rem;
			background: rgba(0, 0, 0, 0.45);
			border: 1px solid rgba(255, 255, 255, 0.25);
			border-radius: 999px;
			color: #ffffff;
			font-size: 1.5rem;
			line-height: 1;
			width: 2.3rem;
			height: 2.3rem;
			display: flex;
			align-items: center;
			justify-content: center;
			cursor: pointer;
			z-index: 100000;
			transition: background-color 150ms ease;
		}

		#doctor_modal_close:hover
		{
			background: rgba(0, 0, 0, 0.72);
		}

		#doctor_modal_inner
		{
			position: relative;
			height: 100%;
			width: 100%;
			display: flex;
			align-items: center;
			justify-content: center;
		}

		#doctor_modal_inner img
		{
			max-width: 100%;
			max-height: 100%;
			width: auto;
			height: auto;
			object-fit: contain;
			border-radius: 6px;
			box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5);
		}

		.doctor_pointer
		{
			cursor: pointer;
		}

		@media (max-width: 640px)
		{
			html, body
			{
				font-size: 15.5px;
			}

			#doctor_left_edge
			{
				flex: 0 0 2.65rem;
				width: 2.65rem;
			}

			#doctor_main
			{
				padding: 1.5rem 1.25rem 3.5rem;
			}

			h1
			{
				font-size: 1.75rem;
			}

			h2
			{
				font-size: 1.3rem;
			}

			.doctor_top_button_item
			{
				padding: 0.45rem 0.7rem;
				font-size: 0.84rem;
			}

			#doctor_modal
			{
				padding: 1rem;
			}
		}

		@media print
		{
			#doctor_left_edge,
			#doctor_top_menu,
			#doctor_edge_menu,
			#doctor_edge_backdrop,
			#doctor_overlay,
			#doctor_modal
			{
				display: none !important;
			}

			#doctor_main
			{
				max-width: none;
				padding: 0;
			}
		}

	</style>`

	return style
}
