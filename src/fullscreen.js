// Fullscreen on phones. Browsers (Android Chrome especially) only allow fullscreen from the END of a tap, so we listen for
// the finger lifting anywhere on the page and go fullscreen then. It's automatic: if the player swipes out of fullscreen,
// the next tap brings it back. The on-screen fullscreen chip turns this off (or on again); the choice is remembered.
// iPhones don't support fullscreen for web pages at all: "Add to Home Screen" is the way there.
var Fullscreen = (function () {
  var de = document.documentElement, wanted = true, quietUntil = 0;
  try { wanted = localStorage.getItem('xb.fs') !== '0'; } catch (e) { /* storage blocked: fine */ }

  function supported() { return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !!(de.requestFullscreen || de.webkitRequestFullscreen); }
  function isOn() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }

  function enter() {
    if (!supported() || isOn()) return;
    try {
      var p = de.requestFullscreen ? de.requestFullscreen({ navigationUI: 'hide' }) : de.webkitRequestFullscreen();
      var lock = function () { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {}); } catch (e) { /* not allowed */ } };
      if (p && p.then) p.then(lock, function () {}); else lock();
    } catch (e) { /* refused: try again on the next tap */ }
  }

  function exit() {
    try { if (document.exitFullscreen) document.exitFullscreen().catch(function () {}); else if (document.webkitExitFullscreen) document.webkitExitFullscreen(); } catch (e) { /* already out */ }
  }

  function setWanted(on) { wanted = on; try { localStorage.setItem('xb.fs', on ? '1' : '0'); } catch (e) { /* ignore */ } }

  // the end of any touch is a chance to (re)enter fullscreen
  function onUp(e) {
    if (!wanted || isOn() || Date.now() < quietUntil) return;
    if (e.type === 'pointerup' && e.pointerType === 'mouse') return;      // laptops: only via the button
    enter();
  }
  document.addEventListener('pointerup', onUp, true);
  document.addEventListener('touchend', onUp, true);

  return {
    supported: supported,
    isOn: isOn,
    // fullscreen chip: off if on; on if off (the request itself happens as the finger lifts)
    toggle: function () {
      if (isOn()) { setWanted(false); quietUntil = Date.now() + 800; exit(); }
      else { setWanted(true); quietUntil = 0; enter(); }
    }
  };
})();
