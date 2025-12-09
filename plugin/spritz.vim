" Spritz Speed Reading Plugin for Vim/Neovim
" Requires: denops.vim, Deno

if exists('g:loaded_spritz')
  finish
endif
let g:loaded_spritz = 1

" Default settings
if !exists('g:spritz_wpm')
  let g:spritz_wpm = 300
endif

if !exists('g:spritz_max_chars')
  let g:spritz_max_chars = 12
endif

if !exists('g:spritz_font_size')
  let g:spritz_font_size = 48
endif

if !exists('g:spritz_window_width')
  let g:spritz_window_width = 600
endif

if !exists('g:spritz_window_height')
  let g:spritz_window_height = 200
endif

if !exists('g:spritz_always_on_top')
  let g:spritz_always_on_top = v:true
endif

if !exists('g:spritz_show_progress')
  let g:spritz_show_progress = v:true
endif
