# phpIPAM IPAM Provider for VCF Automation

This folder has the phpIPAM external IPAM provider package for VCF Automation, so VMs on a network get their static IPs from [phpIPAM](https://phpipam.net) instead of VCF Automation's internal IP ranges.

The provider was written by **Michael Poore**. It is redistributed here unchanged under its Apache License 2.0 (see [LICENSE](./LICENSE)).

- Source and documentation: https://github.com/mpoore/phpipam-vcf-automation
- Release: https://github.com/mpoore/phpipam-vcf-automation/releases/tag/0.1.1
- Write-up: https://mpoore.io/2025/phpipam-integration-for-vmware-vcf-automation-8-x/

**Tested on:** VCF Automation 9.1.1 (VM Apps organisation) with the embedded ABX running environment, phpIPAM in Docker (`phpipam/phpipam-www` behind an nginx HTTPS proxy). The provider itself was built and tested by its author on VCF Automation 8.18.1.

## Package

| File | Size | MD5 | SHA-256 |
|---|---|---|---|
| `phpIPAM-0.1.1.zip` | 13,599,171 bytes | `bf6be328664ee26a07df3b748d2e9ddc` | `281acea271e703b5f6e9ef3bc1938da4d62039f5b7052b9209c7bd361645dfca` |

Import the zip as it is. Don't extract and re-zip it: `registration.yaml` must stay at the top level of the zip, or VCF Automation rejects it with "Bad package format: missing registration.yaml".

## phpIPAM side

- Administration > phpIPAM settings: turn on **API** and **Prettify links**.
- Administration > API: create an app with **App permissions** Read / Write, **App security** "SSL with App code token" and **Nest custom fields** off. The App ID and App code are what VCF Automation uses.
- On each subnet VCF Automation should see, turn on **IP requests** (`allowRequests`). Set the gateway address and a nameserver set on the subnet; VCF Automation reads both into the IP range.
- phpIPAM's sample subnets (10.10.0.0/16, 10.10.1.0/24, 10.10.2.0/24 and an IPv6 /64) ship with IP requests on. Turn them off or delete them, or VCF Automation imports them as ranges too.
- The provider hands out phpIPAM's first free address in the subnet. To keep VCF Automation inside part of a subnet, mark the addresses outside that part as Reserved in phpIPAM.

## VCF Automation side

1. Infrastructure > Integrations > Add Integration > IPAM > **Manage IPAM Providers** > Import Provider Package > `phpIPAM-0.1.1.zip`.
2. Back on the IPAM form, pick provider **phpIPAM**, the ABX running environment, and fill in the phpIPAM hostname (or IP), API App ID and App code. Validate, accept the phpIPAM certificate, Add.
3. Infrastructure > Network Profiles > your profile > Networks > your network > IP Ranges > Add IP Range > **External**, and pick the phpIPAM range.
4. In cloud templates, use `assignment: static` on the machine's network. VCF Automation allocates the IP in phpIPAM at deploy and releases it on delete.

## Things I ran into

- **"SSL with App code token" vs "SSL with User token".** In phpIPAM's database these are `ssl_code` and `ssl_token`. The provider sends the app code as a static token, so the app must use `ssl_code`; with `ssl_token` every call returns HTTP 401.
- **UI import fails with `tus: failed to upload chunk at offset 0`.** The browser upload was cut off before VCF Automation answered. The package can also be imported through the API: `POST /iaas/api/integrations-ipam/package-import` with the zip as a base64 `compressedBundle`, or reserve the upload and send it in chunks with `PATCH /iaas/api/integrations-ipam/package-import/{id}`.
- **Internal and external ranges don't mix.** VCF Automation refuses to attach an external IPAM range to a network that still has internal IP ranges. Detach the internal range first (existing allocations stay on their VMs).
- **Self-signed phpIPAM certificate.** Creating the integration through the API fails with error 3002 until the certificate is passed in `certificateInfo`. Get it from `/iaas/api/certificates/{request id}` of the failed validation.
