import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  getNamedResources,
  type INamedResource,
  type NamedResourceKind,
} from '@named-resources/api';
import { getFavoriteIcon } from '@transactions/components/shared';
import { getTransactionNamedResourceLabel } from '@transactions/utils';

import { EMPTY_EXCLUDED_SYSTEM_NAMES, groupAndSortNamedResources } from './utils';

import {
  Select,
  SelectContent,
  SelectControl,
  SelectGroup,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export type PreloadedNamedResourceOptions = {
  favoriteResources: INamedResource[];
  otherResources: INamedResource[];
  isLoading: boolean;
};

type NamedResourceSelectFieldProps = {
  kind: NamedResourceKind;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  clearable?: boolean;
  clearLabel?: string;
  includeSystem?: boolean;
  excludedSystemNames?: string[];
  preloadedOptions?: PreloadedNamedResourceOptions;
  lazyOptions?: boolean;
};

const EMPTY_RESOURCES: INamedResource[] = [];

const renderResourceOption = (
  resource: INamedResource,
  tNamedResources: (key: string) => string,
) => (
  <span className="flex min-w-0 items-center gap-2">
    {resource.isFavorite ? (
      <span className="shrink-0 text-text-muted">{getFavoriteIcon()}</span>
    ) : null}
    <span className="truncate">
      {getTransactionNamedResourceLabel(resource, tNamedResources)}
    </span>
  </span>
);

// TODO split this component
export const NamedResourceSelectField = ({
  kind,
  value,
  onChange,
  placeholder,
  clearable = false,
  clearLabel,
  includeSystem = kind !== 'categories',
  excludedSystemNames = EMPTY_EXCLUDED_SYSTEM_NAMES,
  preloadedOptions,
  lazyOptions = false,
}: NamedResourceSelectFieldProps) => {
  const { t: tNamedResources, i18n } = useTranslation('namedResources');
  const [open, setOpen] = useState(false);
  const hasPreloadedOptions = preloadedOptions !== undefined;
  const shouldRenderOptions = !lazyOptions || open || Boolean(value);

  const { data = [], isLoading: isQueryLoading } = useQuery({
    queryKey: [kind],
    queryFn: async () => await getNamedResources(kind),
    enabled: !hasPreloadedOptions,
  });
  const collator = useMemo(
    () =>
      hasPreloadedOptions
        ? null
        : new Intl.Collator(i18n.language, {
            sensitivity: 'base',
            numeric: true,
          }),
    [hasPreloadedOptions, i18n.language],
  );

  const computedOptions = useMemo(() => {
    if (hasPreloadedOptions || !collator) {
      return {
        favoriteResources: EMPTY_RESOURCES,
        otherResources: EMPTY_RESOURCES,
      };
    }

    return groupAndSortNamedResources({
      resources: data,
      includeSystem,
      excludedSystemNames,
      collator,
      tNamedResources,
    });
  }, [
    collator,
    data,
    excludedSystemNames,
    hasPreloadedOptions,
    includeSystem,
    tNamedResources,
  ]);

  const favoriteResources =
    preloadedOptions?.favoriteResources ?? computedOptions.favoriteResources;
  const otherResources =
    preloadedOptions?.otherResources ?? computedOptions.otherResources;
  const isLoading = preloadedOptions?.isLoading ?? isQueryLoading;

  const selectedResource = useMemo(() => {
    if (!value) {
      return undefined;
    }

    return (
      favoriteResources.find((resource) => resource.id === value) ??
      otherResources.find((resource) => resource.id === value)
    );
  }, [favoriteResources, otherResources, value]);

  // Radix Select's hidden bubble <select> dispatches a change event with "" when
  // `value` is set programmatically before the portal mounts any <SelectItem>.
  const handleValueChange = useCallback(
    (nextValue: string) => {
      if (!nextValue) {
        return;
      }

      onChange(nextValue);
    },
    [onChange],
  );

  return (
    <SelectControl
      clearable={clearable}
      hasValue={Boolean(value)}
      clearLabel={clearLabel}
      onClear={() => onChange('')}
    >
      <Select
        value={value}
        onValueChange={handleValueChange}
        disabled={isLoading}
        open={open}
        onOpenChange={setOpen}
      >
        <SelectTrigger
          showChevron={!clearable}
          className={clearable ? 'w-full pr-20' : 'w-full'}
        >
          <SelectValue
            placeholder={isLoading ? tNamedResources('loadingResources') : placeholder}
          >
            {selectedResource
              ? renderResourceOption(selectedResource, tNamedResources)
              : undefined}
          </SelectValue>
        </SelectTrigger>
        <SelectContent position="popper" className="max-h-56">
          {shouldRenderOptions ? (
            <>
              {favoriteResources.length > 0 ? (
                <SelectGroup>
                  {favoriteResources.map((resource) => (
                    <SelectItem key={resource.id} value={resource.id}>
                      {renderResourceOption(resource, tNamedResources)}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ) : null}

              {otherResources.length > 0 ? (
                <>
                  {favoriteResources.length > 0 ? <SelectSeparator /> : null}
                  <SelectGroup>
                    {otherResources.map((resource) => (
                      <SelectItem key={resource.id} value={resource.id}>
                        {renderResourceOption(resource, tNamedResources)}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </>
              ) : null}
            </>
          ) : null}
        </SelectContent>
      </Select>
    </SelectControl>
  );
};
