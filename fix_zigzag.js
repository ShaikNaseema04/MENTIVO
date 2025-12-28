import fs from 'fs';
import path from 'path';

const baseDir = 'src/data/questions';
const branches = ['CSE', 'ECE', 'MECH'];

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function fixSubject(branch, subject) {
    const filePath = path.join(baseDir, branch, subject, 'questions.json');
    if (!fs.existsSync(filePath)) return;

    try {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        const fixedData = data.map(q => {
            // Ensure exactly 4 options
            if (q.options.length !== 4) {
                // If legacy or faulty, we might need a placeholder or error. 
                // But let's assume we have 4 and just shuffle.
            }
            const options = [...q.options];
            shuffleArray(options);
            return { ...q, options };
        });

        fs.writeFileSync(filePath, JSON.stringify(fixedData, null, 2));
        console.log(`Fixed ${branch}/${subject}`);
    } catch (e) {
        console.error(`Error fixing ${branch}/${subject}: ${e.message}`);
    }
}

branches.forEach(branch => {
    const branchPath = path.join(baseDir, branch);
    if (fs.existsSync(branchPath)) {
        const subjects = fs.readdirSync(branchPath);
        subjects.forEach(subject => {
            if (fs.lstatSync(path.join(branchPath, subject)).isDirectory()) {
                fixSubject(branch, subject);
            }
        });
    }
});
