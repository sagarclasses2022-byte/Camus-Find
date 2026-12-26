// Cards, native detail dialog and the combined create/edit form.
((C) => {
  const $ = selector => document.querySelector(selector);
  function el(tag, text, cls) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  function link(text, href, cls = 'btn') {
    const a = el('a', text, cls);
    a.href = href;
    return a;
  }
  function button(text, action, cls = '') {
    const b = el('button', text, cls);
    b.type = 'button';
    b.addEventListener('click', action);
    return b;
  }
  const format = value => new Date(value).toLocaleDateString('en-GB',
    {day:'numeric', month:'short', year:'numeric'});

  function picture(item) {
    const img = el('img');
    img.alt = item.title;
    img.src = /^(assets\/images\/[a-z]+\.svg$|data:image\/jpeg;base64,)/.test(item.image)
      ? item.image : 'assets/images/empty.svg';
    return img;
  }
  function badges(item, showActive) {
    const row = el('div', '', 'badges');
    row.append(el('span', item.status, item.status));
    if (showActive || item.itemStatus === 'Recovered')
      row.append(el('span', item.itemStatus, item.itemStatus));
    return row;
  }
  function line(icon, text) {
    const p = el('p');
    p.append(C.icon(icon), el('span', text));
    return p;
  }
  function manage(item, action) {
    const deleting = action === 'delete';
    C.confirm(deleting, item.title, () => {
      const items = C.change(item.id, action);
      $('#details').close();
      C.render(items);
      C.toast(deleting ? 'Report deleted.' : 'Item marked as recovered.');
    });
  }
  const recover = item => button('Mark as Recovered', () => manage(item, 'recover'), 'outline recover');

  async function copyEmail(email, node, b) {
    try {
      await navigator.clipboard.writeText(email);
      b.textContent = 'Copied!';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(node);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      let copied = false;
      try { copied = document.execCommand('copy'); } catch { /* Manual copy stays available. */ }
      b.textContent = copied ? 'Copied!' : 'Email selected — copy manually';
    }
  }

  function details(item) {
    const dialog = $('#details');
    const close = button('×', () => dialog.close(), 'close');
    close.setAttribute('aria-label', 'Close details');
    const body = el('div', '', 'content');
    const heading = el('h2', item.title);
    heading.id = 'item-title';
    const email = el('p', item.contact, 'email');
    const actions = el('div', '', 'actions');
    const mail = 'mailto:' + encodeURIComponent(item.contact).replace('%40','@') +
      '?subject=' + encodeURIComponent('CampusFind: ' + item.title);
    actions.append(link('Contact Reporter', mail),
      button('Copy email', e => copyEmail(item.contact, email, e.currentTarget), 'outline'));
    body.append(badges(item, true), heading, el('p', item.description, 'description'),
      line('box', item.category), line('pin', item.location),
      line('calendar', 'Date ' + item.status.toLowerCase() + ' · ' + format(item.date + 'T00:00:00')),
      line('clock', 'Reported on ' + format(item.createdAt)), email, actions);
    if (item.itemStatus === 'Active') body.append(recover(item));
    dialog.replaceChildren(close, picture(item), body);
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  C.card = (item, mine) => {
    const card = el('article', '', 'panel card');
    const body = el('div', '', 'content');
    const actions = el('div', '', 'actions');
    actions.append(button(mine ? 'View' : 'View Details', () => details(item), 'outline view'));
    if (mine) actions.append(link('Edit', 'report.html?edit=' + encodeURIComponent(item.id), 'btn outline'),
      button('Delete', () => manage(item, 'delete'), 'outline danger'));
    body.append(el('small', item.category), el('h3', item.title),
      line('pin', item.location), line('calendar', 'Reported on ' + format(item.createdAt)), actions);
    if (mine && item.itemStatus === 'Active') body.append(recover(item));
    card.append(picture(item), badges(item, mine), body);
    return card;
  };

  C.message = (container, title, message, ...actions) => {
    const box = el('section', '', 'panel empty');
    const row = el('div', '', 'actions');
    row.append(...actions);
    box.append(el('h2', title), el('p', message), row);
    container.replaceChildren(box);
  };
  C.link = link;

  // Decode locally, preserve aspect ratio and flatten transparent pixels onto white.
  async function resize(file) {
    const image = new Image();
    image.src = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    await image.decode();
    const scale = Math.min(1, 800 / Math.max(image.width, image.height));
    const canvas = el('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.7);
  }

  C.setupReport = (items, params) => {
    const id = params.get('edit');
    const old = items.find(item => item.id === id && item.ownerId === C.user);
    const editor = $('#editor');
    if (id !== null && !old) {
      C.message(editor, 'Report unavailable', 'This report is missing or belongs to another user.',
        link('Back to My Reports', 'my-reports.html'));
      return;
    }

    const form = $('#report');
    const fields = form.elements;
    const save = $('#save');
    const photo = $('#photo');
    const preview = $('#preview');
    const keys = ['title','category','description','location','date','contact'];
    if (old) keys.forEach(key => fields[key].value = old[key]);
    fields.date.max = C.localDate();
    fields.status.value = old ? old.status : params.get('type') === 'found' ? 'Found' : 'Lost';
    function setType() {
      const type = fields.status.value.toLowerCase();
      C.highlight(old ? 'mine' : type);
      $('#heading').textContent = old ? 'Edit report' : 'Report ' + fields.status.value + ' Item';
      $('label[for="location"]').textContent = 'Location ' + type;
      $('label[for="date"]').textContent = 'Date ' + type;
    }
    form.querySelectorAll('[name=status]').forEach(radio => radio.onchange = setType);
    setType();
    const submitText = old ? 'Save changes' : 'Submit report';
    save.textContent = submitText;
    function error(key, message = '') {
      $('#' + key + '-error').textContent = message;
      fields[key].setAttribute('aria-invalid', String(Boolean(message)));
    }
    keys.forEach(key => fields[key].oninput = () => error(key));

    let image = old?.image || '';
    let revision = 0;
    let invalidPhoto = '';
    function showImage() {
      preview.hidden = !image && !photo.files.length;
      const img = preview.querySelector('img');
      img.hidden = !image;
      if (image) img.src = image;
      else img.removeAttribute('src');
    }
    showImage();
    $('#remove').onclick = () => {
      revision++;
      image = invalidPhoto = photo.value = '';
      save.disabled = false;
      error('photo');
      showImage();
    };
    photo.onchange = async () => {
      const file = photo.files[0];
      if (!file) return;
      const token = ++revision;
      invalidPhoto = C.photoError(file);
      error('photo', invalidPhoto);
      save.disabled = !invalidPhoto;
      showImage();
      if (invalidPhoto) return;
      try {
        const jpeg = await resize(file);
        // A newer selection or Remove wins over an earlier, slower decode.
        if (token === revision) image = jpeg;
      } catch {
        if (token === revision) {
          invalidPhoto = 'Cannot read this image. Choose another file.';
          error('photo', invalidPhoto);
        }
      } finally {
        if (token === revision) {
          save.disabled = false;
          showImage();
        }
      }
    };

    form.onsubmit = async event => {
      event.preventDefault();
      if (save.disabled) return;
      const data = {status: fields.status.value, image};
      keys.forEach(key => data[key] = fields[key].value.trim());
      const errors = C.validate(data, photo.files[0]);
      if (invalidPhoto) errors.photo = invalidPhoto;
      [...keys, 'photo'].forEach(key => error(key, errors[key]));
      const first = form.querySelector('[aria-invalid=true]');
      if (first) return first.focus();
      save.textContent = 'Saving…';
      const controls = Array.from(fields);
      controls.forEach(control => control.disabled = true);
      // Give the browser a paint before synchronous localStorage work.
      await new Promise(resolve => setTimeout(resolve, 60));
      try {
        C.change(id, old ? 'edit' : 'create', data);
        C.message(editor, old ? 'Report updated' : 'Report submitted',
          'Your report is saved in this browser.', link('My Reports','my-reports.html'),
          link('Add another report','report.html?type=' + data.status.toLowerCase(),'btn outline'));
        C.toast('Saved successfully.');
      } catch (e) {
        C.toast(e.message, true);
        controls.forEach(control => control.disabled = false);
        save.textContent = submitText;
      }
    };
  };
})(window.CampusFind);
