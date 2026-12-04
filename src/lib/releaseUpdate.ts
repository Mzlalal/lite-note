const repository = "https://github.com/Mzlalal/lite-note";

export function newerRelease(tag: string, current: string): boolean {
  const pattern = /^v?(\d+)\.(\d+)\.(\d+)$/;
  const next = pattern.exec(tag);
  const installed = pattern.exec(current);
  if (!next || !installed) return false;
  for (let index = 1; index <= 3; index++) {
    const difference = Number(next[index]) - Number(installed[index]);
    if (difference !== 0) return difference > 0;
  }
  return false;
}

export async function availableRelease(current: string, signal: AbortSignal) {
  const response = await fetch("https://api.github.com/repos/Mzlalal/lite-note/releases/latest", { signal });
  if (!response.ok) return null;
  const release: { tag_name?: unknown; assets?: unknown } = await response.json();
  if (typeof release.tag_name !== "string" || !newerRelease(release.tag_name, current)) return null;
  const extension = navigator.platform.includes("Win") ? /_setup\.exe$/i
    : navigator.platform.includes("Mac") ? /\.dmg$/i : /\.(AppImage|deb|rpm)$/i;
  if (!Array.isArray(release.assets) || !release.assets.some((asset) =>
    asset && asset.state === "uploaded" && asset.size > 0 &&
    typeof asset.name === "string" && extension.test(asset.name),
  )) return null;
  return { version: release.tag_name, url: `${repository}/releases/tag/${encodeURIComponent(release.tag_name)}` };
}
