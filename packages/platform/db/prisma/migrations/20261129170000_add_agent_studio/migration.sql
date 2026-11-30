ALTER TABLE "team"
    ADD COLUMN "isArchived" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "agent" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "slug" VARCHAR(140) NOT NULL,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "currentVersionId" TEXT,
    "createdById" TEXT,
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "agent_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "agent_status_check" CHECK ("status" IN ('draft', 'published', 'archived'))
);

CREATE TABLE "agent_version" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "versionNumber" INTEGER,
    "systemPrompt" TEXT,
    "providerId" VARCHAR(64),
    "modelId" VARCHAR(128),
    "generationSettings" JSONB NOT NULL DEFAULT '{}',
    "toolBindings" JSONB NOT NULL DEFAULT '[]',
    "knowledgeBaseBindings" JSONB NOT NULL DEFAULT '[]',
    "changeNote" VARCHAR(500),
    "createdById" TEXT,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "agent_version_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "agent_version_published_complete_check" CHECK (
        ("publishedAt" IS NULL AND "versionNumber" IS NULL)
        OR (
            "publishedAt" IS NOT NULL
            AND "versionNumber" IS NOT NULL
            AND "versionNumber" > 0
            AND "systemPrompt" IS NOT NULL
            AND "providerId" IS NOT NULL
            AND "modelId" IS NOT NULL
        )
    ),
    CONSTRAINT "agent_version_number_positive_check" CHECK (
        "versionNumber" IS NULL OR "versionNumber" > 0
    )
);

CREATE UNIQUE INDEX "agent_workspaceId_slug_key" ON "agent"("workspaceId", "slug");
CREATE INDEX "agent_organizationId_idx" ON "agent"("organizationId");
CREATE INDEX "agent_workspaceId_idx" ON "agent"("workspaceId");
CREATE INDEX "agent_organizationId_workspaceId_status_idx"
    ON "agent"("organizationId", "workspaceId", "status");

CREATE UNIQUE INDEX "agent_version_agentId_versionNumber_key"
    ON "agent_version"("agentId", "versionNumber");
CREATE UNIQUE INDEX "agent_version_one_draft_per_agent_key"
    ON "agent_version"("agentId")
    WHERE "publishedAt" IS NULL;
CREATE INDEX "agent_version_agentId_idx" ON "agent_version"("agentId");

ALTER TABLE "agent"
    ADD CONSTRAINT "agent_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "organization"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "agent"
    ADD CONSTRAINT "agent_workspaceId_fkey"
    FOREIGN KEY ("workspaceId") REFERENCES "team"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "agent"
    ADD CONSTRAINT "agent_createdById_fkey"
    FOREIGN KEY ("createdById") REFERENCES "user"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "agent"
    ADD CONSTRAINT "agent_currentVersionId_fkey"
    FOREIGN KEY ("currentVersionId") REFERENCES "agent_version"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "agent_version"
    ADD CONSTRAINT "agent_version_agentId_fkey"
    FOREIGN KEY ("agentId") REFERENCES "agent"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "agent_version"
    ADD CONSTRAINT "agent_version_createdById_fkey"
    FOREIGN KEY ("createdById") REFERENCES "user"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "agent_tool_binding"
    ADD CONSTRAINT "agent_tool_binding_agentId_fkey"
    FOREIGN KEY ("agentId") REFERENCES "agent"("id")
    ON DELETE CASCADE ON UPDATE CASCADE
    NOT VALID;

ALTER TABLE "agent_knowledge_binding"
    ADD CONSTRAINT "agent_knowledge_binding_agentId_fkey"
    FOREIGN KEY ("agentId") REFERENCES "agent"("id")
    ON DELETE CASCADE ON UPDATE CASCADE
    NOT VALID;

CREATE FUNCTION "prevent_published_agent_version_update"() RETURNS trigger AS $$
BEGIN
    IF OLD."publishedAt" IS NOT NULL THEN
        RAISE EXCEPTION 'published agent versions are immutable';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "agent_version_published_immutable"
    BEFORE UPDATE ON "agent_version"
    FOR EACH ROW
    EXECUTE FUNCTION "prevent_published_agent_version_update"();
