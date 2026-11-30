# Changelog: LAB - Credential - Standard (Custom.LAB.Credential)

All notable changes to this cloud template and its Orchestrator package. Newest first.

## 1.0.0 - 2026-11-30

- First release: custom resource `Custom.LAB.Credential` on Dynamic Type `Sandbox.Credential`, stored in configuration element `LAB/Credentials/LAB_CredentialStore` (password as SecureString).
- Create and Delete workflows; day-2 actions Rotate Password, Update Details and Reveal Password with request forms that hide the credential input.
- Workflows return `DynamicTypesManager.getObject()` so the output reaches VCF Automation on Orchestrator 9.1.1.
- Package `com.sandbox.credential_v1.0.0_20261130.package`, setup script and VCF Automation API bodies included.
