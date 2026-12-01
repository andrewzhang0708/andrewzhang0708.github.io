const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { build } = require('./build-schools.cjs');

test('branches inherit main, preserve differences, route pages and share assets', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'school-build-'));
  try {
    fs.mkdirSync(path.join(root, 'school-branches'));
    fs.mkdirSync(path.join(root, 'projects'));
    fs.writeFileSync(path.join(root, 'Schools.txt'), '/nyu-itp\n/asu-cs\n');
    fs.writeFileSync(path.join(root, 'index.html'), '<p>Main bio</p><a href="projects/work.html?q=1#demo">Work</a><img src="Photos/a.png">');
    fs.writeFileSync(path.join(root, 'projects/work.html'), '<a href="../index.html">Home</a><script src="../script.js"></script>');
    fs.writeFileSync(path.join(root, 'school-branches/nyu-itp.json'), JSON.stringify({patches: {'index.html': [{find: 'Main bio', replace: 'ITP bio'}]}}));
    assert.deepEqual(build(root), { schools: 2, pages: 4 });
    const read = file => fs.readFileSync(path.join(root, file), 'utf8');
    assert.match(read('nyu-itp/index.html'), /ITP bio/);
    assert.match(read('asu-cs/index.html'), /Main bio/);
    assert.match(read('nyu-itp/index.html'), /href="projects\/work.html\?q=1#demo"/);
    assert.match(read('nyu-itp/index.html'), /src="..\/Photos\/a.png"/);
    assert.match(read('nyu-itp/projects/work.html'), /href="..\/index.html"/);
    assert.match(read('nyu-itp/projects/work.html'), /src="..\/..\/script.js"/);
    fs.appendFileSync(path.join(root, 'index.html'), '<p>New main content</p>');
    build(root);
    assert.match(read('nyu-itp/index.html'), /New main content/);
    assert.match(read('nyu-itp/index.html'), /ITP bio/);
    const previous = read('nyu-itp/index.html');
    fs.writeFileSync(path.join(root, 'index.html'), '<p>Changed bio</p>');
    assert.throws(() => build(root), /expected one match/);
    assert.equal(read('nyu-itp/index.html'), previous);
    fs.writeFileSync(path.join(root, 'Schools.txt'), '/../escape');
    assert.throws(() => build(root), /unique \/school-name/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
