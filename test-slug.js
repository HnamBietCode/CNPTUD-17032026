const slugify = require('slugify');
console.log('Result:', slugify("Áo thun Cotton", {
    replacement: '-',
    remove: undefined,
    lower: true,
    strict: false,
    locale: 'vi'
}));
