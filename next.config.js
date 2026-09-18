const path = require('path');

/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  // Several lockfiles live above this directory; pin the trace root so Next
  // doesn't infer the home directory as the workspace root.
  outputFileTracingRoot: path.join(__dirname),
};
