// Return field errors without changing the form.
((C) => {
  C.photoError = file => {
    if (!file) return '';
    if (!['image/jpeg','image/png','image/webp'].includes(file.type)) return 'Choose a JPG, PNG or WebP image.';
    if (file.size > 5 * 1024 * 1024) return 'Choose an image of 5 MB or less.';
    return '';
  };

  C.validate = (data, file) => {
    const errors = {};
    for (const [key, min, max] of [['title',3,60], ['description',10,500], ['location',3,80]]) {
      const n = Array.from(data[key]).length;
      if (n < min || n > max) errors[key] = 'Enter ' + min + '–' + max + ' characters.';
    }
    if (!C.categories.includes(data.category)) errors.category = 'Select a category.';
    const day = new Date(data.date + 'T00:00:00');
    if (!data.date || C.localDate(day) !== data.date || data.date > C.localDate())
      errors.date = 'Choose a valid date no later than today.';
    if (!/^[a-z0-9_%+-]+(?:\.[a-z0-9_%+-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(data.contact))
      errors.contact = 'Enter a valid email such as name@example.com.';
    const message = C.photoError(file);
    if (message) errors.photo = message;
    return errors;
  };
})(window.CampusFind);
