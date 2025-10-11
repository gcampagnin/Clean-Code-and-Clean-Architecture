import { AccountRepositoryDatabase } from "../../src/infra/repository/AccountRepository";
import GetRide from "../../src/application/usecase/GetRide";
import RequestRide from "../../src/application/usecase/RequestRide";
import Signup from "../../src/application/usecase/Signup";
import DatabaseConnection, { PgPromiseAdapter } from "../../src/infra/database/DatabaseConnection";
import Registry from "../../src/infra/di/Registry";
import { RideRepositoryDatabase } from "../../src/infra/repository/RideRepository";
import AcceptRide from "../../src/application/usecase/AcceptRide";

let databaseConnection: DatabaseConnection;
let signup: Signup;
let requestRide: RequestRide;
let acceptRide: AcceptRide;
let getRide: GetRide;

beforeEach(() => {
	databaseConnection = new PgPromiseAdapter();
	Registry.getInstance().provide("databaseConnection", databaseConnection);
	const accountRepository = new AccountRepositoryDatabase();
	const rideRepository = new RideRepositoryDatabase();
	Registry.getInstance().provide("accountRepository", accountRepository);
	Registry.getInstance().provide("rideRepository", rideRepository);
	signup = new Signup();
	requestRide = new RequestRide();
	acceptRide = new AcceptRide();
	getRide = new GetRide();
});

test("Deve aceitar uma corrida", async function () {
	const inputSignupPassenger = {
		name: "John Doe",
		email: `john.doe${Math.random()}@gmail.com`,
		cpf: "97456321558",
		password: "asdQWE123",
		isPassenger: true
	};
	const outputSignupPassenger = await signup.execute(inputSignupPassenger);

	const inputSignupDriver = {
		name: "John Doe",
		email: `john.doe${Math.random()}@gmail.com`,
		cpf: "97456321558",
		password: "asdQWE123",
		carPlate: "AAA9999",
		isPassenger: false,
		isDriver: true
	};
	const outputSignupDriver = await signup.execute(inputSignupDriver);

	const inputRequestRide = {
		passengerId: outputSignupPassenger.accountId,
		fromLat: -27.584905257808835,
		fromLong: -48.545022195325124,
		toLat: -27.496887588317275,
		toLong: -48.522234807851476
	};
	const outputRequestRide = await requestRide.execute(inputRequestRide);

	const inputAcceptRide = {
		rideId: outputRequestRide.rideId,
		driverId: outputSignupDriver.accountId
	}
	await acceptRide.execute(inputAcceptRide);

	const outputGetRide = await getRide.execute(outputRequestRide.rideId);
	expect(outputGetRide.driverId).toBe(outputSignupDriver.accountId);
	expect(outputGetRide.status).toBe("accepted");
});

test("Não deve aceitar uma corrida de uma conta que não é motorista", async function () {
	const inputSignupPassenger = {
		name: "John Doe",
		email: `john.doe${Math.random()}@gmail.com`,
		cpf: "97456321558",
		password: "asdQWE123",
		isPassenger: true
	};
	const outputSignupPassenger = await signup.execute(inputSignupPassenger);

	const inputSignupDriver = {
		name: "John Doe",
		email: `john.doe${Math.random()}@gmail.com`,
		cpf: "97456321558",
		password: "asdQWE123",
		isPassenger: true
	};
	const outputSignupDriver = await signup.execute(inputSignupDriver);

	const inputRequestRide = {
		passengerId: outputSignupPassenger.accountId,
		fromLat: -27.584905257808835,
		fromLong: -48.545022195325124,
		toLat: -27.496887588317275,
		toLong: -48.522234807851476
	};
	const outputRequestRide = await requestRide.execute(inputRequestRide);

	const inputAcceptRide = {
		rideId: outputRequestRide.rideId,
		driverId: outputSignupDriver.accountId
	}
	await expect(() => acceptRide.execute(inputAcceptRide)).rejects.toThrow(new Error("The account must be from a driver"));
});

afterEach(async () => {
	await databaseConnection.close();
});
