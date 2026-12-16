const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "name is required"],
            trim: true,
            minlength: [1, "Name cannot be empty"]

        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"]
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [8, "Password must be at least 8 characters"],
            select: false,// so tht user.find() will never return the pasword.
            validate: {
                validator: function (password) {
                    return (
                        /[a-z]/.test(password) &&
                        /[A-Z]/.test(password) &&
                        /[^A-Za-z0-9]/.test(password) &&
                        password.length >= 8
                    );
                },
                message: "message must contain uppercase, lowercase, and a special character"
            },
        },
        age: {
            type: Number,
            required: [true, "age is required "],
            min: [18, "Age must be 18 or above"],
        },
        role: {
            type: String,
            required: false,
            enum: {
                values: ["USER", "ADMIN"],
                message: "Role must be either USER or ADMIN"
            },
            default: USER,
        },
    },
    { timestamps: true }
);

userSchema.set("toJSON", {
    transform: (doc, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
    }
});

userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);
});

module.exports = mongoose.model("User", userSchema);