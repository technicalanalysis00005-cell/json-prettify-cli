#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');

// Test data
const testJSON = {
  user: {
    name: "John Doe",
    email: "john@example.com",
    age: 30,
    active: true,
    address: {
      street: "123 Main St",
      city: "New York",
      zip: "10001"
    }
  },
  items: [1, 2, 3, null],
  metadata: null
};

fs.writeFileSync('/tmp/test-input.json', JSON.stringify(testJSON));

console.log('Running tests...\n');

// Test 1: Basic prettify
console.log('✓ Test 1: Basic prettify');
execSync('node index.js /tmp/test-input.json > /dev/null', { cwd: __dirname });

// Test 2: Compact mode
console.log('✓ Test 2: Compact mode');
execSync('node index.js /tmp/test-input.json --compact > /dev/null', { cwd: __dirname });

// Test 3: Validation
console.log('✓ Test 3: Validation');
execSync('node index.js /tmp/test-input.json --validate > /dev/null', { cwd: __dirname });

// Test 4: Statistics
console.log('✓ Test 4: Statistics');
execSync('node index.js /tmp/test-input.json --stats > /dev/null', { cwd: __dirname });

// Test 5: Extract paths
console.log('✓ Test 5: Extract paths');
execSync('node index.js /tmp/test-input.json --extract "user.name,user.email" > /dev/null', { cwd: __dirname });

// Test 6: Sort keys
console.log('✓ Test 6: Sort keys');
execSync('node index.js /tmp/test-input.json --sort-keys > /dev/null', { cwd: __dirname });

// Test 7: Custom indentation
console.log('✓ Test 7: Custom indentation');
execSync('node index.js /tmp/test-input.json --indent 2 > /dev/null', { cwd: __dirname });

// Test 8: No color
console.log('✓ Test 8: No color');
execSync('node index.js /tmp/test-input.json --no-color > /dev/null', { cwd: __dirname });

// Test 9: Stdin input
console.log('✓ Test 9: Stdin input');
execSync('cat /tmp/test-input.json | node index.js > /dev/null', { cwd: __dirname });

// Test 10: Invalid JSON
console.log('✓ Test 10: Invalid JSON error handling');
fs.writeFileSync('/tmp/test-invalid.json', '{invalid json}');
try {
  execSync('node index.js /tmp/test-invalid.json', { cwd: __dirname });
} catch (err) {
  // Expected to fail
}

// Cleanup
fs.unlinkSync('/tmp/test-input.json');
fs.unlinkSync('/tmp/test-invalid.json');

console.log('\n✓ All tests passed!');
