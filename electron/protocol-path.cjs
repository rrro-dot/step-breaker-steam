'use strict';
// app:// URL -> 저장소 루트 안의 파일 경로. 루트 밖으로 나가는 경로는 null.
const path = require('node:path');

function resolveAppPath(rootDir, urlString) {
  let pathname;
  try {
    // URL 파서가 ..를 정규화해 버리므로 원본 문자열에서도 먼저 거른다.
    if (decodeURIComponent(urlString).includes('..')) return null;
    pathname = decodeURIComponent(new URL(urlString).pathname);
  } catch {
    return null;
  }
  if (pathname === '/' || pathname === '') pathname = '/steam.html';
  const resolved = path.resolve(rootDir, '.' + pathname);
  const root = path.resolve(rootDir);
  if (resolved !== root && !resolved.startsWith(root + path.sep)) return null;
  return resolved;
}

module.exports = { resolveAppPath };
