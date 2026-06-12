#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
};

// Parse command line arguments
const args = process.argv.slice(2);
const flags = {
  compact: args.includes('--compact'),
  validate: args.includes('--validate'),
  stats: args.includes('--stats'),
  noColor: args.includes('--no-color'),
  sortKeys: args.includes('--sort-keys'),
  indent: parseInt(args.find(a => a.startsWith('--indent'))?.split('=')[1] || args[args.indexOf('--indent') + 1] || '4'),
  extract: args.find(a => a.startsWith('--extract'))?.split('=')[1] || args[args.indexOf('--extract') + 1],
};

const inputFile = args.find(a => !a.startsWith('--'));

// Helper functions
function colorize(text, color) {
  if (flags.noColor) return text;
  return `${colors[color]}${text}${colors.reset}`;
}

function syntaxHighlight(json) {
  if (flags.noColor) return json;
  
  return json
    .replace(/"([^"]+)":/g, (match, key) => `${colors.cyan}"${key}"${colors.reset}:`)
    .replace(/: "([^"]*)"/g, (match, val) => `: ${colors.green}"${val}"${colors.reset}`)
    .replace(/: (\d+\.?\d*)/g, (match, num) => `: ${colors.yellow}${num}${colors.reset}`)
    .replace(/: (true|false)/g, (match, bool) => `: ${colors.magenta}${bool}${colors.reset}`)
    .replace(/: null/g, `: ${colors.dim}null${colors.reset}`);
}

function getStats(obj, depth = 0) {
  let stats = {
    maxDepth: depth,
    keyCount: 0,
    arrayCount: 0,
    objectCount: 0,
    nullCount: 0,
    totalSize: JSON.stringify(obj).length,
  };

  if (Array.isArray(obj)) {
    stats.arrayCount++;
    obj.forEach(item => {
      const subStats = getStats(item, depth + 1);
      stats.maxDepth = Math.max(stats.maxDepth, subStats.maxDepth);
      stats.keyCount += subStats.keyCount;
      stats.arrayCount += subStats.arrayCount;
      stats.objectCount += subStats.objectCount;
      stats.nullCount += subStats.nullCount;
    });
  } else if (obj !== null && typeof obj === 'object') {
    stats.objectCount++;
    Object.keys(obj).forEach(key => {
      stats.keyCount++;
      const subStats = getStats(obj[key], depth + 1);
      stats.maxDepth = Math.max(stats.maxDepth, subStats.maxDepth);
      stats.keyCount += subStats.keyCount;
      stats.arrayCount += subStats.arrayCount;
      stats.objectCount += subStats.objectCount;
      stats.nullCount += subStats.nullCount;
    });
  } else if (obj === null) {
    stats.nullCount++;
  }

  return stats;
}

function extractPaths(obj, paths) {
  const result = {};
  paths.split(',').forEach(pathStr => {
    const parts = pathStr.trim().split('.');
    let current = obj;
    let valid = true;
    
    for (const part of parts) {
      if (current && typeof current === 'object' && part in current) {
        current = current[part];
      } else {
        valid = false;
        break;
      }
    }
    
    if (valid) {
      result[pathStr] = current;
    }
  });
  
  return result;
}

function sortKeysRecursive(obj) {
  if (Array.isArray(obj)) {
    return obj.map(sortKeysRecursive);
  } else if (obj !== null && typeof obj === 'object') {
    return Object.keys(obj)
      .sort()
      .reduce((acc, key) => {
        acc[key] = sortKeysRecursive(obj[key]);
        return acc;
      }, {});
  }
  return obj;
}

// Main function
async function main() {
  try {
    let jsonData;
    
    // Read input
    if (!inputFile || inputFile === '-') {
      // Read from stdin
      const chunks = [];
      for await (const chunk of process.stdin) {
        chunks.push(chunk);
      }
      jsonData = Buffer.concat(chunks).toString();
    } else {
      // Read from file
      if (!fs.existsSync(inputFile)) {
        console.error(colorize(`Error: File '${inputFile}' not found`, 'red'));
        process.exit(1);
      }
      jsonData = fs.readFileSync(inputFile, 'utf8');
    }

    // Parse JSON
    let parsed;
    try {
      parsed = JSON.parse(jsonData);
    } catch (err) {
      console.error(colorize('JSON Parse Error:', 'red'));
      console.error(colorize(err.message, 'red'));
      process.exit(1);
    }

    // Validate only mode
    if (flags.validate) {
      console.log(colorize('✓ Valid JSON', 'green'));
      process.exit(0);
    }

    // Stats mode
    if (flags.stats) {
      const stats = getStats(parsed);
      console.log(colorize('JSON Statistics:', 'bright'));
      console.log(`  Max Depth: ${colorize(stats.maxDepth, 'cyan')}`);
      console.log(`  Total Keys: ${colorize(stats.keyCount, 'cyan')}`);
      console.log(`  Objects: ${colorize(stats.objectCount, 'cyan')}`);
      console.log(`  Arrays: ${colorize(stats.arrayCount, 'cyan')}`);
      console.log(`  Nulls: ${colorize(stats.nullCount, 'cyan')}`);
      console.log(`  Size: ${colorize(stats.totalSize + ' bytes', 'cyan')}`);
      process.exit(0);
    }

    // Extract paths mode
    if (flags.extract) {
      parsed = extractPaths(parsed, flags.extract);
    }

    // Sort keys if requested
    if (flags.sortKeys) {
      parsed = sortKeysRecursive(parsed);
    }

    // Format output
    let output;
    if (flags.compact) {
      output = JSON.stringify(parsed);
    } else {
      output = JSON.stringify(parsed, null, flags.indent);
    }

    // Apply syntax highlighting
    output = syntaxHighlight(output);

    console.log(output);
    process.exit(0);

  } catch (err) {
    console.error(colorize('Error:', 'red'));
    console.error(colorize(err.message, 'red'));
    process.exit(1);
  }
}

// Show help
if (args.includes('--help') || args.includes('-h')) {
  console.log(`
${colorize('JSON Prettify CLI', 'bright')}

${colorize('Usage:', 'cyan')}
  json-prettify [file] [options]
  cat file.json | json-prettify [options]

${colorize('Options:', 'cyan')}
  --compact         Output as single line
  --indent <n>      Spaces for indentation (default: 4)
  --validate        Validate JSON without output
  --stats           Show JSON statistics
  --extract <paths> Extract specific key paths (comma-separated)
  --sort-keys       Sort object keys alphabetically
  --no-color        Disable syntax highlighting
  --help, -h        Show this help message

${colorize('Examples:', 'cyan')}
  json-prettify input.json
  json-prettify input.json --compact
  json-prettify input.json --extract "user.name,user.email"
  curl -s https://api.example.com | json-prettify
`);
  process.exit(0);
}

main();
