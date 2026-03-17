const inventoryModel = require('../schemas/inventories');

module.exports = {
    getAll: async (req, res) => {
        try {
            const result = await inventoryModel.find().populate({
                path: 'product',
                select: 'title price category'
            });
            res.send(result);
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },

    getById: async (req, res) => {
        try {
            const result = await inventoryModel.findById(req.params.id).populate({
                path: 'product',
                select: 'title price category'
            });
            if (result) {
                res.send(result);
            } else {
                res.status(404).send({ message: "Inventory ID not found" });
            }
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },

    addStock: async (req, res) => {
        try {
            const { product, quantity } = req.body;
            const inventory = await inventoryModel.findOneAndUpdate(
                { product: product },
                { $inc: { stock: quantity } },
                { new: true, upsert: true }
            );
            res.send(inventory);
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },

    removeStock: async (req, res) => {
        try {
            const { product, quantity } = req.body;
            const inventory = await inventoryModel.findOne({ product: product });
            if (!inventory) return res.status(404).send({ message: "Inventory not found" });

            if (inventory.stock < quantity) {
                return res.status(400).send({ message: "Insufficient stock" });
            }

            inventory.stock -= quantity;
            await inventory.save();
            res.send(inventory);
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },

    reservation: async (req, res) => {
        try {
            const { product, quantity } = req.body;
            const inventory = await inventoryModel.findOne({ product: product });
            if (!inventory) return res.status(404).send({ message: "Inventory not found" });

            if (inventory.stock < quantity) {
                return res.status(400).send({ message: "Insufficient stock for reservation" });
            }

            inventory.stock -= quantity;
            inventory.reserved += quantity;
            await inventory.save();
            res.send(inventory);
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },

    sold: async (req, res) => {
        try {
            const { product, quantity } = req.body;
            const inventory = await inventoryModel.findOne({ product: product });
            if (!inventory) return res.status(404).send({ message: "Inventory not found" });

            if (inventory.reserved < quantity) {
                return res.status(400).send({ message: "Insufficient reserved quantity for sale" });
            }

            inventory.reserved -= quantity;
            inventory.soldCount += quantity;
            await inventory.save();
            res.send(inventory);
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    }
};
