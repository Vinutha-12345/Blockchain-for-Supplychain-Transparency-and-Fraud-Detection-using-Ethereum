let web3;
let contract;
let userAccount;

const contractAddress = "0xacD324CdCadbBB281E88d61eC2479e62196E435d"; // 🟢 Replace with your deployed address
const contractABI = [[
	{
		"inputs": [],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "owner",
				"type": "address"
			}
		],
		"name": "OwnableInvalidOwner",
		"type": "error"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "account",
				"type": "address"
			}
		],
		"name": "OwnableUnauthorizedAccount",
		"type": "error"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "previousOwner",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "newOwner",
				"type": "address"
			}
		],
		"name": "OwnershipTransferred",
		"type": "event"
	},
	{
		"inputs": [],
		"name": "renounceOwnership",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "newOwner",
				"type": "address"
			}
		],
		"name": "transferOwnership",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "owner",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
] ];

// --- Auto Connect to MetaMask on Page Load ---
window.addEventListener("load", async () => {
  if (typeof window.ethereum !== "undefined") {
    web3 = new Web3(window.ethereum);
    try {
      await window.ethereum.request({ method: "eth_requestAccounts" }); // 🔥 MetaMask popup
      const accounts = await web3.eth.getAccounts();
      userAccount = accounts[0];
      document.getElementById("walletStatus").innerText = ✅ Connected: ${userAccount};

      contract = new web3.eth.Contract(contractABI, contractAddress);
      loadProducts();
    } catch (err) {
      document.getElementById("walletStatus").innerText = "❌ Connection rejected!";
    }
  } else {
    document.getElementById("walletStatus").innerText = "🦊 Please install MetaMask!";
  }
});

// --- Add Product ---
document.getElementById("addButton").onclick = async function() {
  if (!contract) {
    alert("Please connect MetaMask first!");
    return;
  }

  const name = document.getElementById("name").value;
  const manufacturer = document.getElementById("manufacturer").value;
  const location = document.getElementById("location").value;

  try {
    await contract.methods.addProduct(name, manufacturer, location)
      .send({ from: userAccount });

    alert("✅ Product added successfully!");
    loadProducts();
  } catch (error) {
    console.error(error);
    alert("❌ Transaction failed!");
  }
};

// --- Load Product List ---
async function loadProducts() {
  if (!contract) return;

  const count = await contract.methods.getProductCount().call();
  const list = document.getElementById("productList");
  list.innerHTML = "";

  for (let i = 0; i < count; i++) {
    const p = await contract.methods.products(i).call();
    const date = new Date(parseInt(p.timestamp) * 1000);
    const item = document.createElement("li");
    item.textContent = ${p.name} | ${p.manufacturer} | ${p.location} | ${date.toLocaleString()};
    list.appendChild(item);
  }
}