import type { INamedResource } from '@named-resources/api';
import { getTransactionNamedResourceLabel } from '@transactions/utils';

export const EMPTY_EXCLUDED_SYSTEM_NAMES: string[] = [];

export const groupAndSortNamedResources = ({
  resources,
  includeSystem,
  excludedSystemNames = EMPTY_EXCLUDED_SYSTEM_NAMES,
  collator,
  tNamedResources,
}: {
  resources: INamedResource[];
  includeSystem: boolean;
  excludedSystemNames?: string[];
  collator: Intl.Collator;
  tNamedResources: (key: string) => string;
}) => {
  const availableResources = resources.filter((resource) => {
    if (resource.type !== 'system') {
      return true;
    }

    if (!includeSystem) {
      return false;
    }

    return !excludedSystemNames.includes(resource.name);
  });

  const sortResourcesByDisplayLabel = (items: INamedResource[]) =>
    [...items].sort((left, right) =>
      collator.compare(
        getTransactionNamedResourceLabel(left, tNamedResources),
        getTransactionNamedResourceLabel(right, tNamedResources),
      ),
    );

  return {
    favoriteResources: sortResourcesByDisplayLabel(
      availableResources.filter((resource) => resource.isFavorite),
    ),
    otherResources: sortResourcesByDisplayLabel(
      availableResources.filter((resource) => !resource.isFavorite),
    ),
  };
};
