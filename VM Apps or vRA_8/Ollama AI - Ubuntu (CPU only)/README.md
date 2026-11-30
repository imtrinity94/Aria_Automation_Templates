# Ollama AI - Ubuntu (CPU only)

A self-service AI VM for VCF Automation: one catalog item gives you an Ubuntu 24.04 VM running [Ollama](https://ollama.com) on CPU only (no GPU, no Private AI Services), a small preloaded model and, optionally, [Open WebUI](https://openwebui.com) as a browser chat.

**Tested on:** VCF Automation 9.1.1 (VM Apps organisation), vSphere 9, Ubuntu 24.04 cloud image, Ollama 0.40.16 and 0.40.19 (the install script takes the current release). Retested on 30 Nov 2026 with IPs from a phpIPAM integration. Template version 1.1.1 (see [CHANGELOG.md](./CHANGELOG.md)).

## What it builds

- Ubuntu 24.04 straight from the Ubuntu cloud image OVA (`imageRef`), so no vCenter template or image mapping is needed.
- Size from `cpuCount` / memory inputs on one virtual socket. No flavor mapping in the template, but see "Sizing limit" below.
- Static IP from the VCF Automation IP range on the network tagged `net:lab-vm-mgmt`, applied by cloud-init (no customization spec).
- Ollama with its API on port 11434 for the network, the chosen model preloaded.
- Optional extra GGUF model pulled straight from Hugging Face (`hf.co/<user>/<repo>:<quant>`).
- Optional Open WebUI on port 80, with the admin account created at deploy time and its background jobs (titles, tags, follow-ups, queries) turned off so they don't queue behind chats on CPU.
- Optional Claude API key: adds Claude models to the Open WebUI model menu next to the local ones, through the Claude API's OpenAI-compatible endpoint.
- Install progress in the VM advanced setting `guestinfo.ollama.status` (readable from vCenter, no guest login) and in `/var/log/ollama-install.log`.

## Inputs

| Input | Default | Notes |
|---|---|---|
| `hostName` | `ollama` | VCF Automation adds a unique suffix |
| `model` | `llama3.2:1b` | Dropdown of small CPU-friendly models, or `none` |
| `hfModel` | blank | e.g. `hf.co/bartowski/SmolLM2-1.7B-Instruct-GGUF:Q4_K_M` |
| `cpuCount` | 16 | 4 to 16 |
| `memoryGb` | 32 | 8 to 32 |
| `diskSizeGb` | 80 | Models and the Open WebUI image live here |
| `userName` / `userPassword` | `ollamaadmin` / required | OS sudo user; the password is also the Open WebUI admin password |
| `enableWebUi` | true | Open WebUI on port 80 |
| `webUiAdminEmail` | `admin@vmw.lab` | Open WebUI login name |
| `claudeApiKey` | blank | Encrypted; leave blank to stay fully local |
| `claudeModels` | `claude-sonnet-5-5,claude-haiku-5-5,claude-opus-5-5` | Used only with a key |

## Change before you use it

The YAML is kept exactly as tested in my lab. For your environment:

- `variables.networkTag`: the capability tag of your network (needs an IP range in VCF Automation for `assignment: static`).
- **Network settings in VCF Automation.** The request form asks for no network values: the IP comes from the IP range (or IPAM integration) on the tagged network, and cloud-init reads the netmask, gateway, DNS servers and search domain from that network (`self.networks[0]`). Open your network profile (Infrastructure > Network Profiles > your profile > Networks), edit the network and make sure the domain, IPv4 CIDR, IPv4 default gateway, DNS servers and DNS search domains are filled in, and that the network has an IP range or an IPAM integration. If any are missing, the VM gets no working network and the install fails at the first download. Configuring these values, and making sure VMs on that network can reach the internet directly (routing, firewall, NAT), is your responsibility: the template only uses what the network gives it and has no proxy settings.

  ![Network settings in the network profile](./images/05-network-profile-network-settings.png)
- `variables.dnsDomain`: your DNS domain.
- The VM needs internet access to the Ubuntu mirror, ollama.com, ghcr.io and Hugging Face.

## Sizing limit

VCF Automation will not size a machine above the largest flavor mapping in the cloud zone's region, even when `cpuCount` and `totalMemoryMB` are set directly in the template. The request fails with "Values set in flavor mappings cannot be exceeded", and the day-2 Resize action is capped the same way. For 16 vCPU / 32 GB, add a flavor mapping of at least that size (I added `XLarge`).

## What to expect (honest numbers)

Measured on Xeon Silver 4216 hosts (2 sockets × 16 cores, 2.1 GHz), through Open WebUI, same prompts each time:

| Setup | ~300-token answer | One-line fact (what VCF stands for) |
|---|---|---|
| `llama3.2:3b`, 8 vCPU | 35.5 s | 1.7 s, correct |
| `llama3.2:1b`, 16 vCPU (default) | 13.3 s | 0.5 s, wrong |

- Generation speed: 3B about 11 tokens/s on 8 vCPU and 16 on 16 vCPU; 1B about 28 tokens/s on 16 vCPU.
- CPU inference is limited by memory bandwidth: going from 8 to 16 vCPU gave about 1.5×, one virtual socket instead of eight about 5%, extra memory nothing.
- Neither small model writes a valid VCF Automation cloud template. Good for simple questions and summaries, not for trusted product-specific answers.
- First boot to usable Open WebUI took 14 to 31 minutes, mostly package downloads from the Ubuntu mirror.

## Access

- Open WebUI: `http://<ip>/`, log in with `webUiAdminEmail` and the password.
- Ollama API: `http://<ip>:11434` (no authentication, lab use only).
- SSH: `ssh <userName>@<ip>`.
- More models later on the VM: `ollama pull <name>` or `ollama pull hf.co/<user>/<repo>:<quant>`.

## Screenshots

Names, hostnames and IP addresses are swapped for example values.

**Catalog request form** (template 1.1.1, default inputs): the model to preload (1) and an optional Hugging Face model (2).

![Catalog request form](./images/01-catalog-request-form.png)

**Deployment overview** with the Ollama API endpoint (1) and the Open WebUI link (2).

![Deployment overview](./images/02-deployment-overview.png)

**Open WebUI chat with `llama3.2:1b`**: answered in about 7 seconds, but the one-liner sorts by the wrong column. Fast, not always right.

![Open WebUI chat](./images/03-open-webui-chat.png)

**Open WebUI model menu** with three Claude models next to the local `llama3.2:1b` and a SmolLM2 model pulled from Hugging Face.

![Open WebUI model menu](./images/04-open-webui-model-menu.png)

## Claude models

When `claudeApiKey` is given, Open WebUI gets a connection to `https://api.anthropic.com/v1` with the `claudeModels` list. Chats with those models leave your environment and are billed per use. A key that isn't scoped to a workspace also needs an `anthropic-workspace-id` header on every request (Admin Panel > Settings > Connections in Open WebUI).
