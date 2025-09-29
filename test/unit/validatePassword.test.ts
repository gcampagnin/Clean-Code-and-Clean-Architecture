import { validatePassword } from "../../src/domain/validatePassword";

test.each([
	"asdFGH123",
	"asdG123456",
	"aG1aG32456",
])("Deve validar a senha %s", function (password: string) {
	const isValid = validatePassword(password);
	expect(isValid).toBe(true);
})

test.each([
	"",
	"asD123",
	"12345678",
	"asdfghjkl",
	"ASDFGHJKL",
	"asdfgh123456",
])("Não deve validar a senha %s", function (password: string) {
	const isValid = validatePassword(password);
	expect(isValid).toBe(false);
})