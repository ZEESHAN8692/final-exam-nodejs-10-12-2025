import { CategoryModel , categoryValidation } from "../model/categoryModel.js";

class CategoryController {
    async createCategory(req, res) {
        try {
            const { error } = categoryValidation.validate(req.body);
            if (error) {
                return res.status(400).json({ error: error.details[0].message });
            }
            const { name, description } = req.body;
            const category = new CategoryModel({ name, description });
            await category.save();
            return res.status(201).json({ message: "Category created successfully", data: category });
        } catch (error) {
            return res.status(500).json({ error: "Internal server error" });
        }
    }

    async getAllCategories(req, res) {
        try {
            const categories = await CategoryModel.find();
            return res.status(200).json({ message: "Categories fetched successfully", data: categories });
        } catch (error) {
            return res.status(500).json({ error: "Internal server error" });
        }
    }

    async getCategoryById(req, res) {
        try {
            const category = await CategoryModel.findById(req.params.id);
            if (!category) {
                return res.status(404).json({ error: "Category not found" });
            }
            return res.status(200).json({ message: "Category fetched successfully", data: category });
        } catch (error) {
            return res.status(500).json({ error: "Internal server error" });
        }
    }

    async updateCategory(req, res) {
        try {
            const { name, description } = req.body;
            const category = await CategoryModel.findByIdAndUpdate(req.params.id, { name, description }, { new: true });
            if (!category) {
                return res.status(404).json({ error: "Category not found" });
            }
            return res.status(200).json({ message: "Category updated successfully", data: category });
        } catch (error) {
            return res.status(500).json({ error: "Internal server error" });
        }
    }

    async deleteCategory(req, res) {
        try {
            const category = await CategoryModel.findByIdAndDelete(req.params.id);
            if (!category) {
                return res.status(404).json({ error: "Category not found" });
            }
            return res.status(200).json({ message: "Category deleted successfully" });
        } catch (error) {
            return res.status(500).json({ error: "Internal server error" });
        }
    }
}

export default new CategoryController();