import fs from 'fs';
import path from 'path';

const baseDir = 'src/data/questions';
const branches = ['CSE', 'ECE', 'MECH'];
const results = [];

function auditSubject(branch, subject) {
    const filePath = path.join(baseDir, branch, subject, 'questions.json');
    if (!fs.existsSync(filePath)) {
        return { branch, subject, error: 'File not found' };
    }

    try {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        const count = data.length;
        const levels = { Beginner: 0, Intermediate: 0, Advanced: 0 };
        const answerPos = { 0: 0, 1: 0, 2: 0, 3: 0, unknown: 0 };

        data.forEach(q => {
            levels[q.level] = (levels[q.level] || 0) + 1;
            const index = q.options.indexOf(q.answer);
            if (index !== -1) {
                answerPos[index]++;
            } else {
                answerPos.unknown++;
            }
        });

        return { branch, subject, count, levels, answerPos };
    } catch (e) {
        return { branch, subject, error: 'Invalid JSON' };
    }
}

branches.forEach(branch => {
    const branchPath = path.join(baseDir, branch);
    if (fs.existsSync(branchPath)) {
        const subjects = fs.readdirSync(branchPath);
        subjects.forEach(subject => {
            if (fs.lstatSync(path.join(branchPath, subject)).isDirectory()) {
                results.push(auditSubject(branch, subject));
            }
        });
    }
});

console.log(JSON.stringify(results, null, 2));
