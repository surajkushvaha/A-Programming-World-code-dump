see diagram at https://www.plantuml.com/

@startuml FullUserManagementERD

'--- USER CORE ---
entity UserEntity {
*id : UUID
*isActive : boolean
*isPersonalAccount : boolean
*systemCreated : boolean
}

entity UserDetailsEntity {
*id
*email
*phone
*firstName
*lastName
*gender
*dateOfBirth
*statusMessage
*profilePicture
*bio
\*meta : JSON
}

entity UserPasswordEntity {
*id
*password
*lastChanged : Date
*expiresAt : Date
}

entity UserSettingsEntity {
*id
*theme
*language
*notificationPreferences : JSON
*twoFactorEnabled : boolean
*twoFactorSecret
\*twoFactorRecoveryCodes : string[]
}

entity UserSecurityEntity {
*id
*failedLoginAttempts : int
*accountLocked : boolean
*lockUntil : Date
*emailVerified : boolean
*phoneVerified : boolean
\*secondaryEmail
}

entity UserAuditEntity {
*id
*createdBy
*updatedBy
*createdAt : Date
\*updatedAt : Date
}

entity SessionEntity {
*id
*refreshToken
*issuedAt
*expiresAt
*ipAddress
*userAgent
*deviceName
*isValid : boolean
}

entity LoginHistoryEntity {
*id
*ipAddress
*userAgent
*timestamp : Date
*location
*status : success | failed | locked
}

entity ActionLogEntity {
*id
*action
*timestamp
*details
\*metadata : JSON
}

entity ConsentEntity {
*id
*consentType : terms | privacy
*acceptedAt
*ipAddress
\*userAgent
}

entity SensitiveAuthEntity {
*id
*lastReauthenticatedAt : Date
}

entity EmailVerificationTokenEntity {
*id
*token
*expiresAt
*createdAt
\*used : boolean
}

entity PasswordResetTokenEntity {
*id
*token
*expiresAt
*createdAt
\*used : boolean
}

entity SSOAuthProviderEntity {
*id
*provider : google | microsoft | github | facebook
*providerId
*accessToken
*refreshToken
*linkedAt
}

entity ImpersonationLogEntity {
*id
*adminId
*targetUserId
*startedAt
*endedAt
*isActive : boolean
\*reason
}

'--- ROLES AND PERMISSIONS ---
entity RoleEntity {
*id
*name
}

entity UserRoleEntity {
\*id
}

entity PermissionEntity {
*id
*name
\*description
}

entity RolePermissionEntity {
\*id
}

'--- ORGANIZATION MODULE ---
entity OrganizationEntity {
*id
*name
\*description
}

entity OrganizationPolicyEntity {
*id
*forceTwoFactor : boolean
*forceReauthentication : boolean
*sessionTimeoutMinutes : int
*reauthenticationIntervalMinutes : int
*allowPersonalAccounts : boolean
\*forceReauthOnSensitive : boolean
}

entity UserOrganizationEntity {
*id
*role
\*isActive : boolean
}

entity OrgRoleEntity {
*id
*name
}

entity OrgPermissionEntity {
*id
*name
\*description
}

entity OrgRolePermissionEntity {
\*id
}

'--- TEAMS ---
entity TeamEntity {
*id
*name
}

entity TeamMemberEntity {
*id
*role
\*isActive : boolean
}

'--- RELATIONSHIPS ---
UserEntity -- UserDetailsEntity
UserEntity -- UserPasswordEntity
UserEntity -- UserSettingsEntity
UserEntity -- UserSecurityEntity
UserEntity -- UserAuditEntity
UserEntity -- SessionEntity
UserEntity -- LoginHistoryEntity
UserEntity -- ActionLogEntity
UserEntity -- ConsentEntity
UserEntity -- SensitiveAuthEntity
UserEntity -- EmailVerificationTokenEntity
UserEntity -- PasswordResetTokenEntity
UserEntity -- SSOAuthProviderEntity
UserEntity -- UserRoleEntity
UserEntity -- UserOrganizationEntity
UserEntity -- ImpersonationLogEntity : admin

UserRoleEntity -- RoleEntity
RoleEntity -- RolePermissionEntity
RolePermissionEntity -- PermissionEntity

OrganizationEntity -- OrganizationPolicyEntity
OrganizationEntity -- UserOrganizationEntity
OrganizationEntity -- TeamEntity
OrganizationEntity -- OrgRoleEntity

UserOrganizationEntity -- OrgRoleEntity

OrgRoleEntity -- OrgRolePermissionEntity
OrgRolePermissionEntity -- OrgPermissionEntity

TeamEntity -- TeamMemberEntity
TeamMemberEntity -- UserEntity

@enduml
