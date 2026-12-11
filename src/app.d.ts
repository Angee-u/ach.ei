import type { Usuario } from '#lib/server/auth.js';

declare global {
	namespace App {
		interface Locals {
			usuario: Usuario | null;
		}
	}
}

export {};
