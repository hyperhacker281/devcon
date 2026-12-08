/* Interactive, entirely synthetic device screens for the portfolio demo.
 * Loaded only with the original WebCodecs receiver. When demo mode is present,
 * screen.js delegates its two sample simulators here; real devices keep using it.
 * All input still arrives through the original touch/mouse/key/text boundary. */
(() => {
  'use strict';

  function phone(cv, g, resize, frame, latency, label) {
    let w = 540, h = 1170, land = false, raf = 0;
    let app = label && /notes/i.test(label) ? 'Notes' : null;
    let typed = '', page = 0, selectedThread = 'Avery Example', wifi = true, sync = true;
    let notes = 'Ideas for tomorrow\n\n- Review the demo flow\n- Check the keyboard controls';
    let outbox = [];
    const hits = [], ripples = [], sentAt = performance.now();
    const apps = ['Notes', 'Messages', 'Photos', 'Settings', 'Browser', 'Files', 'Maps', 'Music', 'Camera', 'Calendar', 'DevCon', 'Mail'];
    const icons = apps.map(name => { const image = new Image(); image.src = window.Demo.appIcon(name); return image; });
    const photos = Array.from({length:6}, (_, i) => { const image = new Image(); image.src = window.Demo.scene('sample-' + i, 400, 280); return image; });
    const threads = [
      ['Avery Example', 'The shared notes are on the laptop.'],
      ['Jordan Example', 'Try the terminal next.'],
      ['DevCon', 'Encrypted demo session connected.']
    ];
    const messages = [
      ['Avery Example', 'Can you send the notes?', false],
      ['Demo User', 'They are in the Notes app now.', true],
      ['Avery Example', 'Perfect—everything stays in the sample session.', false]
    ];

    /** :return: void. Resize the logical phone while keeping touch coordinates normalised. */
    function size() { w = land ? 1170 : 540; h = land ? 540 : 1170; resize(w, h); }
    size();

    /** Draw a rounded rectangular control. */
    function rect(x, y, rw, rh, radius, color) {
      g.fillStyle = color; g.beginPath(); g.moveTo(x + radius, y);
      g.arcTo(x + rw, y, x + rw, y + rh, radius); g.arcTo(x + rw, y + rh, x, y + rh, radius);
      g.arcTo(x, y + rh, x, y, radius); g.arcTo(x, y, x + rw, y, radius); g.closePath(); g.fill();
    }

    /** Draw one line in the sample display. */
    function text(value, x, y, size, color, align, weight) {
      g.fillStyle = color || '#172132'; g.font = (weight || 400) + ' ' + (size || 22) + 'px system-ui, sans-serif';
      g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.fillText(String(value), x, y);
    }

    /** :return: void. Add a control's hit area in logical screen coordinates. */
    function button(title, x, y, bw, bh, action, fill) {
      rect(x, y, bw, bh, 13, fill || '#e6edf6'); text(title, x + bw / 2, y + bh / 2, 19, '#142638', 'center', 600);
      hits.push({x, y, w:bw, h:bh, action});
    }

    /** OS status and bottom-nav bars are kept in every application. */
    function chrome(title) {
      rect(0, 0, w, 58, 0, '#f6f8fb');
      const now = new Date();
      text(now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}), 23, 30, 18, '#1a2639', 'left', 600);
      text(wifi ? 'Wi-Fi · 78%' : 'Offline · 78%', w - 24, 30, 16, '#1a2639', 'right');
      if (title) { rect(0, 58, w, 76, 0, '#f6f8fb'); text(title, 26, 97, 29, '#142238', 'left', 700); }
      rect(0, h - 70, w, 70, 0, '#f6f8fb');
      text('‹', w * .18, h - 35, 45, '#32445a', 'center');
      text('○', w * .5, h - 35, 33, '#32445a', 'center');
      text('□', w * .82, h - 35, 31, '#32445a', 'center');
    }

    /** Split a long synthetic note into readable lines. */
    function lines(value, max) {
      const result = [];
      value.split('\n').forEach(source => {
        let current = '';
        source.split(' ').forEach(word => {
          if (current && current.length + word.length + 1 > max) { result.push(current); current = ''; }
          // Keep an exceptionally long unbroken token inside the display.
          while (word.length > max) { if (current) { result.push(current); current = ''; } result.push(word.slice(0, max)); word = word.slice(max); }
          current = current ? current + ' ' + word : word;
        });
        result.push(current);
      });
      return result;
    }

    /** The home screen launches a functional sample app, not just an animation. */
    function home(t) {
      const gradient = g.createLinearGradient(0, 0, w, h);
      gradient.addColorStop(0, '#253e91'); gradient.addColorStop(1, '#7650bb');
      g.fillStyle = gradient; g.fillRect(0, 0, w, h);
      const now = new Date();
      text(now.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}), 24, 32, 18, '#fff', 'left', 600);
      text('78%', w - 25, 32, 17, '#fff', 'right');
      text(now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}), w / 2, 109, 59, '#fff', 'center', 250);
      rect(35, 166, w - 70, 59, 30, '#ffffffeb');
      text(typed ? typed.slice(-30) : 'Tap Notes, Messages, Photos or Settings', 60, 196, 18, typed ? '#26334c' : '#6a758b');
      const cols = 4, gw = w - 70, cell = gw / cols;
      apps.forEach((name, index) => {
        const x = 35 + (index % cols) * cell + cell / 2;
        const y = 260 + Math.floor(index / cols) * 147 + 46;
        const iconSize = 74;
        if (icons[index].complete) g.drawImage(icons[index], x - iconSize / 2, y - iconSize / 2, iconSize, iconSize);
        text(name, x, y + 58, 17, '#fff', 'center', 500);
        hits.push({x:x-cell/2+6, y:y-42, w:cell-12, h:145, action:() => open(name)});
      });
      rect(0, h - 70, w, 70, 0, '#ffffff1a');
      text('‹', w * .18, h - 35, 45, '#fff', 'center');
      text('○', w * .5, h - 35, 33, '#fff', 'center');
      text('□', w * .82, h - 35, 31, '#fff', 'center');
    }

    /** Render the selected application and register its controls. */
    function drawApp() {
      g.fillStyle = '#f6f8fb'; g.fillRect(0, 0, w, h);
      chrome(app);
      if (app === 'Notes') {
        rect(25, 161, w - 50, h - 270, 17, '#fff');
        /* Keep the visible document separate from the home-screen search field. */
        lines(notes + ((performance.now() / 500) % 2 < 1 ? '|' : ''), 29).slice(-17).forEach((line, i) => text(line, 45, 205 + i * 39, 22, '#2a354b'));
        text('Local note · type on your keyboard', 28, h - 139, 17, '#738398');
      } else if (app === 'Messages') {
        const rows = selectedThread ? messages.concat(outbox.map(body => ['Demo User', body, true])) : threads;
        if (selectedThread) {
          text(selectedThread, 27, 167, 20, '#65758c', 'left', 600);
          rows.forEach(([sender, body, mine], i) => {
            const x = mine ? w / 2 : 27, y = 207 + i * 112;
            rect(x, y, w / 2 - 27, 88, 16, mine ? '#c9ecf0' : '#e6ebf1');
            text(sender, x + 13, y + 20, 13, '#617389');
            lines(body, 24).slice(0, 2).forEach((line, j) => text(line, x + 13, y + 45 + j * 21, 17, '#20354b'));
          });
          rect(27, h - 205, w - 54, 68, 20, '#fff');
          text(typed ? typed.slice(-33) : 'Type a message, then press Enter', 49, h - 171, 20, typed ? '#22354d' : '#8792a1');
        } else {
          threads.map(([sender, body], i) => {
            text(sender, 28, 188 + i * 100, 23, '#22324b', 'left', 600);
            text(body, 28, 221 + i * 100, 17, '#68788c');
          });
        }
        button('Inbox', w - 132, 143, 103, 49, () => { selectedThread = null; typed = ''; });
        if (!selectedThread) hits.push({x:0, y:143, w, h:300, action:() => { selectedThread = 'Avery Example'; }});
      } else if (app === 'Photos') {
        text('6 generated images · no camera roll', 28, 168, 18, '#6f7e92');
        photos.forEach((image, i) => {
          const x = 28 + (i % 2) * ((w - 62) / 2 + 9), y = 204 + Math.floor(i / 2) * 222;
          rect(x, y, (w - 69) / 2, 186, 12, '#dbe4ed');
          if (image.complete && image.naturalWidth) {
            g.save(); g.beginPath(); g.rect(x, y, (w - 69) / 2, 164); g.clip();
            g.drawImage(image, x, y, (w - 69) / 2, 164); g.restore();
          }
          text('Sample ' + (i + 1), x + 10, y + 175, 14, '#52637c');
        });
      } else if (app === 'Settings') {
        text('Synthetic device settings', 28, 176, 19, '#6b7c91');
        button(wifi ? 'Wi-Fi · connected' : 'Wi-Fi · off', 28, 220, w - 56, 82, () => { wifi = !wifi; });
        button(sync ? 'Device sync · enabled' : 'Device sync · off', 28, 331, w - 56, 82, () => { sync = !sync; });
        button('Rotate the phone', 28, 442, w - 56, 82, () => { land = !land; size(); });
        rect(28, 559, w - 56, 160, 16, '#e4edf4');
        lines('Controls here change only this little device. They do not change your browser, Wi-Fi or a real handset.', 39).forEach((line, i) => text(line, 46, 593 + i * 30, 18, '#50637b'));
      } else if (app === 'DevCon') {
        text('Secure sample link', 28, 171, 19, '#617891');
        rect(28, 217, w - 56, 230, 21, '#112d45');
        text('DevCon', 52, 258, 31, '#e7f2ff', 'left', 700);
        text(sync ? 'Clipboard sync on' : 'Clipboard sync off', 52, 304, 20, '#a1dbe0');
        text('2 sample peers connected', 52, 345, 18, '#a9bad0');
        text('Local simulation · no network', 52, 404, 16, '#7d93ab');
        button('Send a sample hand-off', 28, 490, w - 56, 83, () => { notes = 'Notes from DevCon\n\nSent from the sample phone.';
          banner = {s:'Hand-off saved in Notes', t:performance.now()}; });
      } else if (app === 'Browser') {
        rect(25, 162, w - 50, 67, 16, '#fff'); text(typed || 'Local example search', 46, 196, 20, '#26374f');
        text('A private little browser', 29, 292, 32, '#152f4f', 'left', 700);
        lines(typed ? `You searched for “${typed}”. This is a generated sample page; no search request was sent.` : 'Type a search and press Enter to see a local result. No web page is opened.', 39).forEach((line, i) => text(line, 29, 347 + i * 38, 21, '#637890'));
        button('Return to Notes', 28, h - 217, w - 56, 70, () => open('Notes'));
      } else {
        text('Sample ' + app + ' app', 30, 177, 22, '#59718e');
        ['This app is part of the interactive sample phone.', 'Type a note, open a thread, browse the generated gallery,', 'or go back to choose another app.'].forEach((line, i) => text(line, 30, 230 + i * 39, 20, '#314561'));
        button('Open a sample note', 28, 390, w - 56, 76, () => open('Notes'));
      }
    }

    /** Launch or navigate within a synthetic application. */
    function open(name) {
      if (name === 'Messages') selectedThread = null;
      app = name; typed = ''; banner = null;
    }

    /** :return: void. Key events remain meaningful in the current app. */
    function key(code) {
      const backspace = code === 'Backspace' || code === 'KEYCODE_DEL';
      const enter = code === 'Enter' || code === 'KEYCODE_ENTER';
      if (code === 'KEYCODE_BACK' || code === 'Escape') { app = null; typed = ''; return; }
      if (backspace) { if (app === 'Notes') notes = notes.slice(0, -1); else typed = typed.slice(0, -1); return; }
      if (!enter) return;
      if (app === 'Notes') { notes += '\n'; return; }
      if (app === 'Messages' && selectedThread && typed.trim()) { outbox.push(typed.trim()); typed = ''; return; }
      if (!app || app === 'Browser') app = 'Browser';
    }

    let down = null, rafOn = true;
    function draw(t) {
      hits.length = 0;
      if (app) drawApp(); else home(t);
      for (let i = ripples.length - 1; i >= 0; i--) {
        const point = ripples[i], age = (t - point.t) / 450;
        if (age >= 1) { ripples.splice(i, 1); continue; }
        g.fillStyle = '#9fe7ff' + Math.round((1 - age) * 90).toString(16).padStart(2, '0');
        g.beginPath(); g.arc(point.x * w, point.y * h, 20 + age * 42, 0, 7); g.fill();
      }
      if (banner && (t - banner.t < 2300 || app !== 'Browser')) {
        if (banner) {
          const alpha = Math.min(1, (2300 - (t - banner.t)) / 400);
          g.globalAlpha = alpha;
          rect(35, h - 151, w - 70, 55, 27, '#142a42ed');
          text(banner.s, w / 2, h - 123, 20, '#fff', 'center', 600); g.globalAlpha = 1;
        }
      }
      cv.dataset.demoView = app || 'home';
      cv.dataset.demoInput = app === 'Notes' ? notes : typed;
      cv.dataset.demoMessages = String(outbox.length);
      cv.dataset.demoWifi = String(wifi);
      cv.dataset.demoSync = String(sync);
      frame();
      if (Math.random() < .22) latency(12 + Math.random() * 12);
      if (rafOn) raf = requestAnimationFrame(draw);
    }
    // Tapping an app's Back button clears the notification like the original home gesture.
    let banner = null;
    raf = requestAnimationFrame(draw);

    return {
      stop() { rafOn = false; cancelAnimationFrame(raf); },
      input(message) {
        const now = performance.now();
        if (message.t === 'touch') {
          if (message.a === 'down') down = {x:message.x, y:message.y};
          if (message.a === 'move' && down && Math.hypot(message.x - down.x, message.y - down.y) > .08) down.drag = true;
          if (message.a === 'up') {
            if (down && !down.drag) {
              const x = message.x * w, y = message.y * h;
              ripples.push({x:message.x, y:message.y, t:now});
              if (y > h - 70) {
                if (message.x < .34) { app = null; typed = ''; }
                else if (message.x < .67) { app = null; typed = ''; page = 0; }
                else banner = {s:'Recent apps', t:now};
              } else {
                for (let i = hits.length - 1; i >= 0; i--) {
                  const hit = hits[i];
                  if (x >= hit.x && x <= hit.x + hit.w && y >= hit.y && y <= hit.y + hit.h) { hit.action(); break; }
                }
              }
            }
            down = null;
          }
        }
        if (message.t === 'text') {
          if (app === 'Notes') notes += message.s;
          else if (app === 'Messages' || app === 'Browser' || !app) typed += message.s;
        }
        if (message.t === 'key' && message.a === 'down') key(message.code);
        if (message.t === 'clipboard' && message.paste) { if (app === 'Notes') notes += message.s; else typed += message.s; }
        if (message.t === 'clipboard' && !message.paste) banner = {s:'Sample clipboard received', t:now};
        if (message.t === 'home') { app = null; typed = ''; page = 0; }
        if (message.t === 'back') { app = null; typed = ''; }
        if (message.t === 'recents') banner = {s:'Recent apps', t:now};
        if (message.t === 'power') banner = {s:'Sample power control', t:now};
        if (message.t === 'rotate') { land = !land; size(); }
        if (message.t === 'scroll' && !app) page = message.dx < 0 ? 1 : 0;
        if (message.t === 'config') banner = {s:(message.maxSize >= 1920 ? 'High' : 'Balanced') + ' · ' + message.fps + ' fps', t:now};
      }
    };
  }

  /** A three-app fake Windows desktop: editable notes, file picker and safe terminal. */
  function desktop(cv, g, resize, frame, latency, cursor, onConfig) {
    const w = 1600, h = 900;
    let app = 'Notepad', typed = 'Sample project notes\n\nPair the devices.\nTry the phone apps.\nRead a file locally.', input = '', locked = false, pin = '', start = false;
    let mx = .5, my = .5, raf = 0, runs = 0;
    const hits = [];
    let terminal = ['DevCon sample terminal  [local simulation, no shell]', 'Type “help” to see the available commands.'];
    const files = [['Notes.txt', 'Editable sample note'], ['Project-plan.md', 'Native client ideas and test notes'], ['Readme.md', 'Synthetic device workspace']];
    resize(w, h);
    if (onConfig) setTimeout(() => onConfig({codec:'demo',width:w,height:h,display:0,displays:[{index:0,name:'Display 1 (main)',width:1600,height:900,primary:true}]}), 0);

    /** Draw a basic rounded window. */
    function rect(x, y, rw, rh, r, color) {
      g.fillStyle = color; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + rw, y, x + rw, y + rh, r); g.arcTo(x + rw, y + rh, x, y + rh, r); g.arcTo(x, y + rh, x, y, r); g.arcTo(x, y, x + rw, y, r); g.closePath(); g.fill();
    }
    function text(value, x, y, size, color, align, weight) { g.fillStyle = color; g.font = (weight || 400) + ' ' + size + 'px system-ui, sans-serif'; g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.fillText(String(value), x, y); }
    function hit(x, y, rw, rh, action) { hits.push({x,y,w:rw,h:rh,action}); }
    function wrap(value, length) {
      const out = [];
      value.split('\n').forEach(line => { while (line.length > length) { out.push(line.slice(0, length)); line = line.slice(length); } out.push(line); }); return out;
    }

    /** Terminal commands have a tiny explicit vocabulary and no host execution. */
    function enter() {
      if (app !== 'Terminal') { typed += '\n'; return; }
      const command = input.trim();
      terminal.push('C:\\Demo> ' + command);
      if (command === 'help') terminal.push('dir · date · echo <text> · clear · help');
      else if (command === 'dir') terminal.push('Notes.txt   Project-plan.md   Readme.md   <DIR> demo-assets');
      else if (command === 'date') terminal.push(new Date().toDateString() + ' (sample session)');
      else if (command === 'clear' || command === 'cls') terminal = [];
      else if (command.startsWith('echo ')) terminal.push(command.slice(5));
      else if (command) terminal.push('A simulated terminal only. Try “help”.');
      terminal = terminal.slice(-17); input = '';
    }

    function draw(t) {
      hits.length = 0;
      const gr = g.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, '#082e70'); gr.addColorStop(.6, '#1464b7'); gr.addColorStop(1, '#51a9dc');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      text('D', 80, 95, 45, '#fff', 'center', 700); text('DevCon notes', 75, 141, 16, '#d6efff', 'center');
      if (!locked) {
        const x = 285, y = 100, width = 1020, height = 630;
        rect(x, y, width, height, 11, app === 'Terminal' ? '#121922' : '#f7f9fc');
        rect(x, y, width, 56, 11, app === 'Terminal' ? '#202a37' : '#e3eaf2');
        g.fillStyle = app === 'Terminal' ? '#202a37' : '#e3eaf2'; g.fillRect(x, y + 28, width, 28);
        text(app + (app === 'Notepad' ? ' — editable demo document' : ' — sample workspace'), x + 24, y + 29, 21, app === 'Terminal' ? '#d6e5f6' : '#253b53', 'left', 600);
        text('—    □    ×', x + width - 25, y + 29, 22, app === 'Terminal' ? '#bbcee1' : '#50637c', 'right');
        hit(x + width - 60, y, 60, 56, () => { app = 'Files'; });
        if (app === 'Notepad') {
          wrap(typed + ((t / 600) % 2 < 1 ? '|' : ''),  seventy()).slice(-15).forEach((line, i) => text(line, x + 34, y + 101 + i * 35, 22, '#27374d'));
          text('Type directly into the document · File opens the sample folder', x + 30, y + height - 32, 17, '#647a92');
        } else if (app === 'Terminal') {
          terminal.forEach((line, i) => text(line.slice(0, 77), x + 31, y + 93 + i * 29, 20, '#baf3c9'));
          text('C:\\Demo> ' + input + ((t / 600) % 2 < 1 ? '_' : ''), x + 31, y + height - 43, 21, '#d2fff0');
        } else {
          text('Sample folder', x + 32, y + 100, 26, '#263c56', 'left', 700);
          files.forEach((file, i) => {
            const fy = y + 147 + i * 103;
            rect(x + 25, fy, width - 50, 84, 8, '#e7eef6');
            text('▤', x + 50, fy + 42, 31, '#4274ad');
            text(file[0], x + 104, fy + 30, 22, '#2e425a', 'left', 600);
            text(file[1], x + 104, fy + 60, 17, '#647890');
            hit(x + 25, fy, width - 50, 84, () => { app = 'Notepad'; typed = file[0] + '\n\n' + file[1] + '\n\nEdit this sample with your keyboard.'; });
          });
        }
      }
      if (locked) {
        g.fillStyle = '#092a67aa'; g.fillRect(0, 0, w, h);
        text(new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}), w / 2, 276, 112, '#fff', 'center', 250);
        text('Demo User · any PIN + Enter', w / 2, 452, 27, '#fff', 'center');
        rect(w / 2 - 185, 505, 370, 65, 8, '#f2f8ffdd'); text(pin ? '•'.repeat(pin.length) : 'PIN', w / 2, 537, 25, '#22364c', 'center');
      }
      if (start) {
        rect(w / 2 - 310, 265, 610, 505, 13, '#18263aee');
        text('Start with a sample app', w / 2 - 275, 313, 27, '#f2f8ff', 'left', 700);
        ['Notepad','Files','Terminal'].forEach((name, i) => {
          rect(w / 2 - 275, 359 + i * 100, 540, 81, 9, '#243a55');
          text(name, w / 2 - 245, 399 + i * 100, 24, '#e4f0ff', 'left', 600);
          hit(w / 2 - 275, 359 + i * 100, 540, 81, () => { app = name; start = false; });
        });
        text('Click outside this menu to dismiss it', w / 2 - 273, 716, 16, '#aabdd0');
      }
      // Fixed-position app icons keep the in-screen controls discoverable and testable.
      rect(0, h - 74, w, 74, 0, '#17202bef');
      [['Start',.32],['Notepad',.42],['Files',.52],['Terminal',.62]].forEach(([name, fraction]) => {
        const x = w * fraction;
        rect(x - 62, h - 61, 124, 49, 7, (start && name === 'Start') || app === name ? '#3a638b' : '#263547');
        text(name === 'Start' ? '⊞' : name === 'Terminal' ? '›_' : name === 'Files' ? '▤' : '▢', x, h - 36, 23, '#eff8ff', 'center', 600);
        hit(x - 62, h - 61, 124, 49, () => { if (name === 'Start') start = !start; else { app = name; start = false; } });
      });
      text(new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}), w - 35, h - 35, 19, '#e4f0ff', 'right');
      const px = mx * w, py = my * h;
      g.fillStyle = '#fff'; g.strokeStyle = '#18283a'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); g.lineTo(px, py + 29); g.lineTo(px + 9, py + 23); g.lineTo(px + 21, py + 21); g.closePath(); g.fill(); g.stroke();
      cv.dataset.demoView = app;
      cv.dataset.demoInput = app === 'Notepad' ? typed : input;
      cv.dataset.demoTerminal = terminal.join('\n');
      frame(); runs++; if (runs % 15 === 0) latency(17 + Math.random() * 10);
      raf = requestAnimationFrame(draw);
    }
    function seventy() { return 72; }
    raf = requestAnimationFrame(draw);
    return {
      stop() { cancelAnimationFrame(raf); },
      input(m) {
        if (m.t === 'mouse' && typeof m.x === 'number') { mx = m.x; my = m.y; cursor({x:mx,y:my}); }
        if (m.t === 'mouse' && m.a === 'down') {
          const x = mx * w, y = my * h;
          if (!locked) {
            let used = false;
            for (let i = hits.length - 1; i >= 0; i--) { const item = hits[i]; if (x >= item.x && x <= item.x + item.w && y >= item.y && y <= item.y + item.h) { item.action(); used = true; break; } }
            if (!used && start) start = false;
          }
        }
        if (m.t === 'text') {
          if (locked) pin += m.s;
          else if (app === 'Terminal') input += m.s;
          else if (app === 'Notepad') typed += m.s;
        }
        if (m.t === 'key' && m.a === 'down') {
          if (m.code === 'Enter') { if (locked) { locked = false; pin = ''; } else enter(); }
          if (m.code === 'Backspace') { if (locked) pin = pin.slice(0, -1); else if (app === 'Terminal') input = input.slice(0, -1); else typed = typed.slice(0, -1); }
          // With a hardware keyboard the original desktop receiver sends DOM codes
          // (KeyD, Digit1, Space), not a text event for every character.
          const letter = /^Key([A-Z])$/.exec(m.code);
          const digit = /^Digit([0-9])$/.exec(m.code);
          if (letter || digit || m.code === 'Space') {
            const character = letter ? letter[1].toLowerCase() : digit ? digit[1] : ' ';
            if (locked) pin += character;
            else if (app === 'Terminal') input += character;
            else if (app === 'Notepad') typed += character;
          }
        }
        if (m.t === 'clipboard' && m.paste) { if (app === 'Terminal') input += m.s; else typed += m.s; }
        if (m.t === 'lock') { locked = true; pin = ''; typed = typed; }
        if (m.t === 'win') start = !start;
        if (m.t === 'cad') { locked = true; pin = ''; }
      }
    };
  }

  window.DemoScreenInteractions = {phone, desktop};
})();
