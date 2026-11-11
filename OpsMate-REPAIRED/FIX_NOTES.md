# Angular compatibility fix

Pinned Angular framework, CLI, compiler CLI, and devkit to 19.2.15, aligned with the original Angular 19 application. Removed deprecated `defaultProject` in angular.json and bound the dev server to localhost.

Run `CLEAN_INSTALL_WINDOWS.cmd` on Windows, or manually delete `node_modules` and `package-lock.json`, then `npm install`, `npm run build`, and `npm start`.

No AWS resources or real Claude Code execution are invoked by this demo. Run `npm audit` after install; security findings require review and are not automatically resolved by this compatibility change.
