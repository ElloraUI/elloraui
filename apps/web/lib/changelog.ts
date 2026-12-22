import type { ComponentEntry } from "@/config/registry";

export const UNRELEASED_VERSION = "Unreleased";
export const INITIAL_RELEASE_VERSION = "0.1.0";

interface ReleaseLike {
  version: string;
}

/**
 * The first release in the changelog is often the upcoming, unreleased
 * version. "Latest" belongs to the newest published release, not that draft.
 */
export function getLatestPublishedVersion(
  releases: ReleaseLike[]
): string | undefined {
  return releases.find((release) => release.version !== UNRELEASED_VERSION)
    ?.version;
}

/**
 * Components first shipped in a given release. The initial release predates
 * `addedIn` markers, so unmarked components fall back to it; components
 * marked "Unreleased" are never attributed to 0.1.0.
 */
export function getNewComponentsForRelease(
  releaseVersion: string,
  entries: ComponentEntry[]
): ComponentEntry[] {
  return entries.filter((component) => {
    if (releaseVersion === UNRELEASED_VERSION) {
      return component.addedIn === UNRELEASED_VERSION;
    }

    if (component.addedIn === releaseVersion) {
      return true;
    }

    return (
      releaseVersion === INITIAL_RELEASE_VERSION && !component.addedIn
    );
  });
}

export function getReleaseAnchorId(version: string): string {
  return version === UNRELEASED_VERSION ? "unreleased" : `v${version}`;
}
