# Changelog: LAB - Ollama AI - Ubuntu

All notable changes to this cloud template. Newest first.

## 1.1.1 - 2026-11-19

- Default model is now `llama3.2:1b` (listed first in the dropdown); `llama3.2:3b` is second, labelled as better answers at about half the speed.
- Default size is now 16 vCPU / 32 GB (the lab XLarge flavor mapping).
- Removed the "Claude models" row from the deployment overview: it listed the Claude model names even when no key was given. A note explains that Claude models only appear when a key was given.

## 1.1.0 - 2026-11-19

- Added optional **Extra Hugging Face model** input (`hf.co/<user>/<repo>:<quant>`), pulled at deploy time next to the catalog model.
- Added optional encrypted **Claude API key** and **Claude models** inputs. When a key is given, Open WebUI gets a connection to the Claude API (OpenAI-compatible endpoint `https://api.anthropic.com/v1`) with a fixed model list, so Claude models sit in the same model menu as the local ones.
- VM now uses one virtual socket (`coreCount` = `cpuCount`).
- Open WebUI starts with its background jobs off (title, tags, follow-ups, autocomplete, search and retrieval queries), so they no longer queue behind chats on a CPU-only Ollama. Its default OpenAI connection starts off.
- vCPU maximum lowered to 16 and memory maximum to 32 GB, matching the largest lab flavor mapping (XLarge).
- Install progress now reports 5 steps in `guestinfo.ollama.status`.

## 1.0.0 - 2026-11-18

- First release: Ubuntu 24.04 cloud image (imageRef), cpuCount/memory inputs, static IP from the vRA IP range on `net:lab-vm-mgmt`.
- CPU-only Ollama with the API on port 11434, model chosen from a dropdown of small models and preloaded through the Ollama API.
- Optional Open WebUI on port 80 with the admin account created at deploy time.
- Install progress in `guestinfo.ollama.status`.
