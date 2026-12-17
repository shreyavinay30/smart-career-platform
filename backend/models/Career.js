const mongoose = require('mongoose');

const stepSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    duration: { type: String, default: '2 weeks' },
    resources: [{ type: String }]
});

const careerSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, unique: true },
        category: { type: String, required: true }, // e.g. Software, Data, Design
        description: { type: String, required: true },
        avgSalary: { type: String, default: '₹6 - 12 LPA' },
        demandLevel: { type: String, enum: ['High', 'Medium', 'Low'], default: 'High' },
        skills: [{ type: String }],
        roadmap: [stepSchema]
    },
    { timestamps: true }
);

module.exports = mongoose.model('Career', careerSchema);