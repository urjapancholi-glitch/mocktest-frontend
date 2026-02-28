import { build } from 'vite';
import fs from 'fs';

async function run() {
    if (fs.existsSync('build_error.txt')) {
        fs.unlinkSync('build_error.txt');
    }
    if (fs.existsSync('build_success.txt')) {
        fs.unlinkSync('build_success.txt');
    }
    try {
        await build();
        fs.writeFileSync('build_success.txt', 'success', 'utf8');
    } catch (err) {
        fs.writeFileSync('build_error.txt', String(err.stack || err), 'utf8');
    }
}
run();
