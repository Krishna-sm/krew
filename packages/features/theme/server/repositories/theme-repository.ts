import type {
  CreateCustomThemeOutput,
  CustomThemeRecord,
  UpdateCustomThemeOutput,
  UserThemePreference,
} from "@krew/contracts-theme"

export interface IThemeRepository {
  findPreferenceByUserId(userId: string): Promise<UserThemePreference | null>
  upsertPreference(
    userId: string,
    data: UserThemePreference
  ): Promise<UserThemePreference>
  listCustomThemesByUserId(userId: string): Promise<CustomThemeRecord[]>
  findCustomThemeById(
    userId: string,
    id: string
  ): Promise<CustomThemeRecord | null>
  findCustomThemeByName(
    userId: string,
    name: string,
    excludeId?: string
  ): Promise<CustomThemeRecord | null>
  createCustomTheme(
    userId: string,
    data: CreateCustomThemeOutput
  ): Promise<CustomThemeRecord>
  updateCustomTheme(
    userId: string,
    id: string,
    patch: Partial<CreateCustomThemeOutput>
  ): Promise<CustomThemeRecord>
  deleteCustomThemeAndResetIfActive(
    userId: string,
    id: string,
    fallbackThemeId: string
  ): Promise<boolean>
}
