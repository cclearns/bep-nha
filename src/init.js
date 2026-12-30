applyTheme(); render();
{ const m = location.hash.match(/^#\/mon\/(.+)$/); if (m && BY[m[1]]) openDish(m[1]); }
openShared();
