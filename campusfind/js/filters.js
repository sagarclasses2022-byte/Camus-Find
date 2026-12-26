// filter() makes a new array so sorting never mutates stored reports.
window.CampusFind.filter = (items, {q = '', category, status, sort} = {}) => {
  const query = q.trim().toLowerCase();
  return items.filter(item =>
    (!category || item.category === category) &&
    (!status || item.status === status) &&
    [item.title, item.description].some(value => value.toLowerCase().includes(query))
  ).sort((a, b) => (sort === 'oldest' ? 1 : -1) * (a.createdAt - b.createdAt));
};
