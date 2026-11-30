# LAB Credential - Custom Resource (Dynamic Types)

A VCF Automation custom resource, `Custom.LAB.Credential`, backed by an Orchestrator Dynamic Type (`DynamicTypes:Sandbox.Credential`). Each deployment stores a lab service account (user name, system, owner, description) in an Orchestrator configuration element, with the password kept as a SecureString. The password is generated when it is left empty. Three day-2 actions come with it: **Rotate Password**, **Update Details** and **Reveal Password**.

**Tested on:** VCF Automation 9.1.1 (VM Apps organisation) with its embedded VCF Operations Orchestrator 9.1.1 (build 25643527), 30 Nov 2026. Template version 1.0.0 (see [CHANGELOG.md](./CHANGELOG.md)).

Full walkthrough on the blog: [cloudblogger.co.in](https://cloudblogger.co.in).

## What's in this folder

| File | What it is |
|---|---|
| `blueprint.yaml` | Cloud template `LAB - Credential - Standard` |
| `vro/com.sandbox.credential_v1.0.0_20261130.package` | Orchestrator package: action module `com.sandbox.credential` (finders and store helpers) and the five workflows |
| `vro/setup-credential-dynamic-type.js` | One-time setup: creates the configuration element, defines the Dynamic Type and binds the finder actions |
| `vcfa/custom-resource-type.json` | Body for `POST /form-service/api/custom/resource-types` |
| `vcfa/resource-action-*.json` | Bodies for `POST /form-service/api/custom/resource-actions` (one per day-2 action, with a request form that hides the credential input) |

Peek inside the package without Orchestrator: [vRO Peekage](https://vro-peekage.vercel.app/?url=https%3A%2F%2Fgithub.com%2Fimtrinity94%2FAria_Automation_Templates%2Fblob%2Fmain%2FVM%2520Apps%2520or%2520vRA_8%2FLAB%2520Credential%2520-%2520Custom%2520Resource%2520(Dynamic%2520Types)%2Fvro%2Fcom.sandbox.credential_v1.0.0_20261130.package)

## Setup

1. Import the package into Orchestrator.
2. Run `vro/setup-credential-dynamic-type.js` once (as a scriptable task or a temporary action). It is safe to run again.
3. In VCF Automation, create the custom resource (Design > Custom Resources, or POST `vcfa/custom-resource-type.json` after filling in your project id and Orchestrator integration id).
4. Create the three resource actions the same way (`vcfa/resource-action-*.json`).
5. Import `blueprint.yaml` as a cloud template and deploy.

## Things to know

- **Return `DynamicTypesManager.getObject()` from the workflows.** On Orchestrator 9.1.1 an object built with `makeObject()` or `Server.findForType()` is dropped from the workflow output, VCF Automation sees no output, and the request fails with `status is empty ()`. `getObject()` returns a proxy (type + id) that is serialised correctly.
- **The custom resource schema must come from the workflow inputs and outputs.** The runnable item needs `inputParameters` and `outputParameters`, and the external-type output (`credential`) must be a computed object. Otherwise the API answers *"The original VMware Aria Automation Orchestrator schema must contain at least one computed object property"*. `POST /form-service/api/custom/schema-generation` gives you the schema VCF Automation expects.
- **Only `credential.*` is refreshed.** The top-level properties (`owner`, `description`, ...) are the create-time inputs and never change. Day-2 changes show under `credential.*`.
- **Day-2 workflows get the resource automatically.** An input of the external type is bound to the resource, so the request form can leave it out.
- **The `Sandbox` namespace node in the Orchestrator inventory stays empty.** `hasCredentialChildren` returns false and VCF Automation does not need the tree. The type and its bindings are under Dynamic Types > Type Hierarchy.
- **Reveal Password is for labs.** The password is never stored in plain text; only a flag is saved and the finder reads the SecureString when it is set. While revealed, anyone who can see the deployment can read it. Rotate Password hides it again.
- The generated password uses `Math.random`, which is fine for a lab but is not a cryptographic generator.

## Change before you use it

- Names follow my lab naming standard (`LAB`, `com.sandbox.*`, namespace `Sandbox`). Rename to your own customer code before using it anywhere else.
- `vcfa/*.json`: replace `<your-project-id>` and `<your-orchestrator-integration-id>`.

![Dynamic type and finder bindings](./images/01-dynamic-types-inventory.png)

![Create workflow run started by VCF Automation](./images/05-create-workflow-run.png)

![What is stored in the configuration element](./images/06-credential-store-after.png)

![Resource properties after the day-2 actions](./images/16b-revealed-password.png)
