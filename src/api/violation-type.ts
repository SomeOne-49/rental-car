import { TDataGridRequestParams } from '@/components';
import { OffsetBounds, Paginated } from '@/api/common.ts';
import { axios } from '@/api/axios.ts';
import { PaginatedResponseModel, ResponseModel, ResponseModelOrNull } from '@/api/response.ts';

export interface IViolationTypeTableData {
  id: string;
  code: string;
  title: {
    en?: string;
    ar?: string;
    tr?: string;
  };
}

export interface ViolationTypeModel {
  id: string;
  code: string;
  titleEn?: string;
  titleAr?: string;
  titleTr?: string;
}
const mapViolationTypeToModel = (violationType: ViolationTypeModel): IViolationTypeTableData => ({
  id: violationType.id,
  code: violationType.code,
  title: {
    en: violationType.titleEn,
    ar: violationType.titleAr,
    tr: violationType.titleTr
  }
});

export const getViolationTypeTitle = (
  violationType: IViolationTypeTableData,
  language: 'en' | 'ar' | 'tr'
): string | undefined => {
  switch (language) {
    case 'en':
      return violationType.title.en;
    case 'ar':
      return violationType.title.ar;
    case 'tr':
      return violationType.title.tr;
  }
};

export const getViolationTypes = async (
  params: TDataGridRequestParams
): Promise<Paginated<IViolationTypeTableData>> => {
  const filters =
    params.filters?.reduce(
      (acc, filter) => {
        acc[filter.id] = filter.value;
        return acc;
      },
      {} as Record<string, unknown>
    ) ?? {};
  const violationTypes = await axios.get<PaginatedResponseModel<ViolationTypeModel>>(
    '/api/violations/types/index',
    {
      params: {
        page: params.pageIndex,
        size: params.pageSize,
        search: filters['__any'] && filters['__any'].toString(),
        ...(params.sorting?.[0] && {
          sort: `${params.sorting[0].id},${params.sorting[0].desc ? 'desc' : 'asc'}`
        })
      }
    }
  );

  return {
    data: violationTypes.data.result.content.map(mapViolationTypeToModel),
    totalCount: violationTypes.data.result.totalElements
  };
};

export const searchViolationTypes = async (
  params: TDataGridRequestParams | OffsetBounds
): Promise<Paginated<IViolationTypeTableData>> => {
  const requestParams =
    'start' in params
      ? {
          offset: params.start,
          size: params.end - params.start + 1,
          search: params.search
        }
      : {
          page: params.pageIndex,
          size: params.pageSize,
          search: params.filters?.[0] && params.filters[0].value,
          ...(params.sorting?.[0] && {
            sort: `${params.sorting[0].id},${params.sorting[0].desc ? 'desc' : 'asc'}`
          })
        };

  const violationTypes = await axios.get<PaginatedResponseModel<ViolationTypeModel>>(
    '/api/violations/types/index',
    {
      params: requestParams
    }
  );

  return {
    data: violationTypes.data.result.content.map(mapViolationTypeToModel),
    totalCount: violationTypes.data.result.totalElements
  };
};

export const getViolationTypeById = async (
  id: string
): Promise<ResponseModel<IViolationTypeTableData>> => {
  const res = await axios.get<ResponseModel<ViolationTypeModel>>(
    `/api/violations/types/show/${id}`
  );

  return {
    success: res.data.success,
    message: res.data.message,
    result: mapViolationTypeToModel(res.data.result)
  };
};

export const createViolationType = async (
  data: FormData
): Promise<ResponseModelOrNull<IViolationTypeTableData>> => {
  const response = await axios.post<ResponseModelOrNull<ViolationTypeModel>>(
    '/api/violations/types/create',
    data
  );
  return {
    success: response.data.success,
    message: response.data.message,
    result: response.data.result ? mapViolationTypeToModel(response.data.result) : null
  };
};

export const updateViolationType = async (
  id: string,
  data: FormData
): Promise<ResponseModelOrNull<IViolationTypeTableData>> => {
  data.append('id', id);
  const response = await axios.put<ResponseModelOrNull<ViolationTypeModel>>(
    '/api/violations/types/update',
    data
  );
  return {
    success: response.data.success,
    message: response.data.message,
    result: response.data.result ? mapViolationTypeToModel(response.data.result) : null
  };
};

export const deleteViolationType = async (
  id: string
): Promise<ResponseModelOrNull<IViolationTypeTableData>> => {
  const response = await axios.get<ResponseModelOrNull<ViolationTypeModel>>(
    `/api/violations/types/delete/${id}`
  );

  return {
    success: response.data.success,
    message: response.data.message,
    result: response.data.result ? mapViolationTypeToModel(response.data.result) : null
  };
};
