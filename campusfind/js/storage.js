// One shared namespace. Keep the entire collection in one atomic storage write.
window.CampusFind = (() => {
  const key = 'campusfind_items_v1';
  const user = 'demo-user';
  const categories = ['Electronics', 'ID Cards', 'Books & Notes', 'Wallets', 'Keys',
    'Bags', 'Clothing', 'Accessories', 'Other'];

  function localDate(d = new Date()) {
    const pad = n => String(n).padStart(2, '0');
    return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-');
  }

  function seed() {
    const rows = [
      ['Midnight headphones', 0, 'Central Library', 'Lost', 'Black over-ear headphones with a small scratch on the left ear cup.', 'headphones'],
      ['Student ID card', 1, 'Canteen entrance', 'Found', 'Blue lanyard and a second-year engineering ID. Please confirm your roll number.', 'id'],
      ['Tan leather wallet', 3, 'Academic Block B', 'Lost', 'A brown bifold wallet with a bus pass and two library receipts inside.', 'wallet'],
      ['Hostel keys', 4, 'Basketball court', 'Found', 'Two silver keys on a round ring with a green tag. Left with the sports desk.', 'keys'],
      ['Blue backpack', 5, 'Computer Lab 2', 'Lost', 'Royal blue backpack containing a notebook and a charging cable.', 'bag'],
      ['Data structures notes', 2, 'Lecture Hall 4', 'Found', 'Handwritten C++ notes with a stack diagram on the first page.', 'book'],
      ['Green hoodie', 6, 'Sports complex', 'Lost', 'Forest green pullover with a front pocket, size medium.', 'hoodie'],
      ['Analog wristwatch', 7, 'Seminar hall', 'Found', 'Round dial watch with a dark strap, found near the projector.', 'watch'],
      ['Steel water bottle', 8, 'Physics lab', 'Lost', 'Mint insulated bottle with a silver lid and a dent near the base.', 'bottle'],
      ['Wireless headphones', 0, 'Hostel A lounge', 'Found', 'Foldable black headphones found on a sofa after the quiz night.', 'headphones']
    ];
    return rows.map(([title, index, location, status, description, art], i) => {
      const createdAt = Date.now() - (i * 21 + 1) * 3600000;
      return { id: createdAt.toString(36) + '-demo' + i,
        ownerId: [0, 3, 7].includes(i) ? user : 'demo-student-2',
        title, category: categories[index], description, location, status,
        date: localDate(new Date(createdAt)), createdAt, updatedAt: createdAt,
        itemStatus: [3, 8].includes(i) ? 'Recovered' : 'Active',
        image: 'assets/images/' + art + '.svg',
        contact: ['riya','aman','dev','riya','neha','ishan','sana','riya','kabir','jay'][i] + '@example.com' };
    });
  }

  function write(items) {
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch (error) {
      throw new Error(error.name === 'QuotaExceededError'
        ? 'Storage is full. Remove a photo or delete an old report and retry.'
        : 'Cannot save. Allow local storage in your browser.');
    }
  }

  function read() {
    let raw;
    try { raw = localStorage.getItem(key); }
    catch { throw new Error('Browser storage is unavailable. Allow local storage and refresh.'); }
    if (raw === null) {
      const items = seed();
      write(items);
      return items;
    }
    try {
      const items = JSON.parse(raw);
      const fields = ['id','ownerId','title','category','description','location','date','image','contact'];
      if (!Array.isArray(items) || !items.every(item =>
        fields.every(field => typeof item[field] === 'string') &&
        Number.isFinite(item.createdAt) && Number.isFinite(item.updatedAt) &&
        ['Lost','Found'].includes(item.status) && ['Active','Recovered'].includes(item.itemStatus)
      )) throw new Error();
      return items;
    } catch {
      throw new Error('Saved reports are damaged. Your data has been left untouched. Check browser storage.');
    }
  }

  function change(id, action, fields) {
    const items = read();
    const now = Date.now();
    if (action === 'create') {
      items.unshift({ ...fields, id: now.toString(36) + '-' + Math.random().toString(36).slice(2, 9),
        ownerId: user, itemStatus: 'Active', createdAt: now, updatedAt: now });
    } else {
      const index = items.findIndex(item => item.id === id);
      const item = items[index];
      if (!item || (action !== 'recover' && item.ownerId !== user))
        throw new Error('This report is no longer available to you.');
      if (action === 'delete') items.splice(index, 1);
      else if (action === 'recover') Object.assign(item, {itemStatus: 'Recovered', updatedAt: now});
      else if (action === 'edit') {
        const {title, category, description, location, date, status, contact, image} = fields;
        Object.assign(item, {title, category, description, location, date, status, contact, image, updatedAt: now});
      }
    }
    write(items);
    return items;
  }
  return {user, categories, localDate, read, change};
})();
