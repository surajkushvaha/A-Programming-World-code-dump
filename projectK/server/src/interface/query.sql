CREATE TABLE EntitySystem (
    _id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(10) NOT NULL CHECK (type IN ('folder', 'file')),
    parent VARCHAR(255),
    ownerId VARCHAR(255) NOT NULL,
    path VARCHAR(1024),
    size BIGINT,
    publicAccess_isPublic BOOLEAN NOT NULL,
    publicAccess_roleId VARCHAR(255),
    createdAt TIMESTAMP NOT NULL,
    updatedAt TIMESTAMP NOT NULL,
    FOREIGN KEY (parent) REFERENCES EntitySystem(_id),
    FOREIGN KEY (ownerId) REFERENCES User(_id),
    FOREIGN KEY (publicAccess_roleId) REFERENCES Role(_id)
);

CREATE TABLE SharedAccess (
    entityId VARCHAR(255) NOT NULL,
    userId VARCHAR(255),
    roleId VARCHAR(255),
    PRIMARY KEY (entityId, userId, roleId),
    FOREIGN KEY (entityId) REFERENCES EntitySystem(_id),
    FOREIGN KEY (userId) REFERENCES User(_id),
    FOREIGN KEY (roleId) REFERENCES Role(_id)
);

CREATE TABLE User (
    _id VARCHAR(255) PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    createdAt TIMESTAMP NOT NULL,
    updatedAt TIMESTAMP NOT NULL
);

CREATE TABLE UserRole (
    userId VARCHAR(255) NOT NULL,
    roleId VARCHAR(255) NOT NULL,
    PRIMARY KEY (userId, roleId),
    FOREIGN KEY (userId) REFERENCES User(_id) ON DELETE CASCADE,
    FOREIGN KEY (roleId) REFERENCES Role(_id) ON DELETE CASCADE
);

CREATE TABLE Role (
    _id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    createdAt TIMESTAMP NOT NULL,
    updatedAt TIMESTAMP NOT NULL
);

CREATE TABLE Permissions (
    _id VARCHAR(255) PRIMARY KEY,
    canViewFolder BOOLEAN NOT NULL,
    canViewFile BOOLEAN NOT NULL,
    canCreateFolder BOOLEAN NOT NULL,
    canCreateFile BOOLEAN NOT NULL,
    canDeleteFolder BOOLEAN NOT NULL,
    canDeleteFile BOOLEAN NOT NULL,
    canRenameFolder BOOLEAN NOT NULL,
    canRenameFile BOOLEAN NOT NULL,
    canUploadFile BOOLEAN NOT NULL,
    canUploadFolder BOOLEAN NOT NULL,
    canDownloadFile BOOLEAN NOT NULL,
    canDownloadFolder BOOLEAN NOT NULL,
    FOREIGN KEY (_id) REFERENCES Role(_id) ON DELETE CASCADE
);
