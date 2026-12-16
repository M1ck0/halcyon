"""The loading-screen snippet.

Home Assistant draws its loading screen before it knows the theme, so it follows the computer's light or dark
setting: a light theme on a dark computer shows a dark screen that then turns white. When a page is left, the
snippet remembers the page's real background and text colour; on the next load it paints the loading screen in
those colours before anything else is drawn. If the computer switched between light and dark meanwhile and the
theme follows the computer, the loading screen follows the computer too.
"""
from __future__ import annotations

MARK = "halcyon_start"

SNIPPET = (
    "<script>/* halcyon_start: the loading screen in the theme's own colours */(function(){try{"
    "var K='halcyon-start-bg',d=document.documentElement,m=matchMedia('(prefers-color-scheme: dark)'),"
    "s=JSON.parse(localStorage.getItem(K)||'null');"
    "if(s&&s.bg&&!(s.auto&&s.os!==m.matches)){"
    "var st=document.createElement('style');"
    "st.textContent='html,body #ha-launch-screen{background-color:'+s.bg+' !important;color:'+s.fg+' !important}"
    "html{color-scheme:'+(s.dark?'dark':'light')+' !important}';"
    "document.head.appendChild(st);var seen=false;"
    "new MutationObserver(function(r,o){var l=document.getElementById('ha-launch-screen');"
    "if(l){seen=true;return}if(seen){st.remove();o.disconnect()}})"
    ".observe(d,{childList:true,subtree:true})}"
    "var save=function(){var c=getComputedStyle(d),v=(c.backgroundColor.match(/[0-9.]+/g)||[]).map(Number);"
    "if(v.length<3||v[3]===0)return;var dk=.2126*v[0]+.7152*v[1]+.0722*v[2]<128;"
    "localStorage.setItem(K,JSON.stringify({bg:c.backgroundColor,fg:c.color,dark:dk,os:m.matches,auto:dk===m.matches}))};"
    "addEventListener('pagehide',save);"
    "document.addEventListener('visibilitychange',function(){if(document.hidden)save()})"
    "}catch(e){}})()</script>"
)

assert "{{" not in SNIPPET and "{%" not in SNIPPET and "{#" not in SNIPPET  # the start page is a Jinja template
