document.addEventListener('DOMContentLoaded', function() {
  if (typeof M === 'undefined') return;

  // Initialize Sidenav
  var sidenavElems = document.querySelectorAll('.sidenav');
  M.Sidenav.init(sidenavElems);

  // Initialize Parallax
  var parallaxElems = document.querySelectorAll('.parallax');
  M.Parallax.init(parallaxElems, {
    responsiveThreshold: 0
  });
});

// Standard Konami sequence, with Enter used as the final Start key.
var konamiCode = [
  'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
  'b', 'a', 'Enter'
];
var konamiIndex = 0;

document.addEventListener('keydown', function(e) {
  var key = (e.key && e.key.length === 1) ? e.key.toLowerCase() : e.key;
  if (key === konamiCode[konamiIndex]) {
    konamiIndex++;
    if (konamiIndex === konamiCode.length) {
      document.body.classList.add('barrel-roll');
      setTimeout(function() {
        var rand = Math.random();
        if (rand < 0.1) {
          alert("A barrel roll has occurred. Please refer to the Wii Operations Manual for help troubleshooting.");
        } else if (rand < 0.2) {
          alert("You cannot install Wii WADs on Doom.");
        } else {
          alert("You really are that bored, aren't you?");
        }
        document.body.classList.remove('barrel-roll');
      }, 1000);
      konamiIndex = 0;
    }
  } else {
    konamiIndex = (key === konamiCode[0]) ? 1 : 0;
  }
});
