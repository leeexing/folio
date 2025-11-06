export type riskGroupIdType = '1001001' | '1001002' | '1002001' | '1002002'

export const riskGroupIdEnum = {
  '1001001': '人核',
  '1001002': '卫检',
  '1002001': '行核',
  '1002002': '开包',
  '1003001': '国际转国内等待区-核辐射-行核',
  '1003002': '国际转国内等待区-识别区-开包',
  'peopleNuclear': '1001001',
  'healthInspection': '1001002',
  'luggageNuclear': '1002001',
  'unpacking': '1002002',
  'luggageNuclearOfInternationalToDomestic': '1003001',
  'unpackingOfInternationalToDomestic': '1003002',
}
