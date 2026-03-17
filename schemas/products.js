let mongoose = require('mongoose');
let productSchema = new mongoose.Schema({
    title: {
        type: String,
        unique: [true, "title khong duoc trung"],
        required: [true, "title khong duoc rong"]
    },
    slug: {
        type: String,
        unique: [true, "slug khong duoc trung"],
        required: [true, "slug khong duoc rong"]
    },
    price: {
        type: Number,
        default: 0,
        min: [0, "gia khong duoc nho hon 0"],
    },
    description: {
        type: String,
        default: ""
    },
    images: {
        type: [String],
        default: ["https://i.imgur.com/ZANVnHE.jpeg"]
    },
    category: {
        type: mongoose.Types.ObjectId,
        ref: 'category',
        required: true
    }
    ,
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
})

//hook
productSchema.pre('save', async function () {
    if (!this.slug && this.title) {
        const slugify = require('slugify');
        this.slug = slugify(this.title, { lower: true, locale: 'vi' });
    }
    
    let Product = this.constructor;
    let products = await Product.find({
        slug: new RegExp(`^${this.slug}(-[0-9]+)?$`, 'i'),
        _id: { $ne: this._id }
    });
    
    if (products.length > 0) {
        this.slug = this.slug + "-" + products.length;
    }
})
module.exports = new mongoose.model(
    'product', productSchema
)

