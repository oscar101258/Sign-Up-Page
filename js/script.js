window.addEventListener("DOMContentLoaded", () => {
  document.querySelector("#zip").addEventListener("change", displayCity);
  document.querySelector("#state").addEventListener("change", displayCounties);
  document.querySelector("#username").addEventListener("change", checkUserName);
  document.querySelector("#password").addEventListener("focus", async () => {
    let suggested = await suggestPassword(12);
    document.querySelector(
      "#suggestedPassword"
    ).textContent = `Suggested: ${suggested}`;
  });

  displayStates();
});

// safe api calls
async function safeFetch(url) {
  try {
    let response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error("Fetch failed: ", error);
    return null;
  }
}

async function displayCity() {
  //alert("Getting city name");

  let zipCode = document.querySelector("#zip").value.trim();
  if (!zipCode) return;
  // console.log(zipCode);

  let url = `https://csumb.space/api/cityInfoAPI.php?zip=${zipCode}`;
  let response = await fetch(url);
  let data = await response.json();
  //console.log(data);

  if (data.city) {
    document.querySelector("#city").innerHTML = data.city;
    document.querySelector("#latitude").innerHTML = data.latitude;
    document.querySelector("#longitude").innerHTML = data.longitude;
  } else {
    document.querySelector("#city").innerHTML = "Zipcode not found";
    document.querySelector("#latitude").innerHTML = "";
    document.querySelector("#longitude").innerHTML = "";
  }
}

async function displayStates() {
  let stateList = document.querySelector("#state");
  if (!stateList) return;

  let url = `https://csumb.space/api/allStatesAPI.php`;
  let data = await safeFetch(url);
  if (!data) return;

  //let data = await response.json();

  stateList.innerHTML = `<option value=''>Select a State</option>`;

  data.forEach((item) => {
    let abbrev = item.abbreviation ? item.abbreviation.trim() : "";
    let stateName = item.state ? item.state : "Unknown State";
    stateList.innerHTML += `<option value="${abbrev}">${stateName}</option>`;
  });
}

async function displayCounties() {
  //get the selected state
  let stateSelect = document.querySelector("#state");
  let countySelect = document.querySelector("#county");

  if (!stateSelect || !countySelect) return;

  let state = stateSelect.value.trim();

  if (!state) {
    countySelect.innerHTML = "<option value=''>Select a state first</option>";
    return;
  }

  //clear current counties
  countySelect.innerHTML = "<option value=''>Loading counties...</option>";

  let url = `https://csumb.space/api/countyListAPI.php?state=${state}`;
  let data = await safeFetch(url);

  if (!data) {
    countySelect.innerHTML = "<option value=''>No counties found</option>";
    return;
  }

  countySelect.innerHTML = "<option value=''>Select a County</option>";

  //populate dropdown
  data.forEach((item) => {
    if (item.county) {
      let option = document.createElement("option");
      option.value = item.county;
      option.textContent = item.county;
      countySelect.appendChild(option);
    }
  });
}

async function checkUserName() {
  let username = document.querySelector("#username").value.trim();
  if (!username) return;

  let url = `https://csumb.space/api/usernamesAPI.php?username=${username}`;
  let data = await safeFetch(url);
  let usernameError = document.querySelector("#usernameError");

  if (data && data.available) {
    usernameError.textContent = "Username available!";
    usernameError.style.color = "green";
  } else {
    usernameError.textContent = "Username Taken";
    usernameError.style.color = "red";
  }
}

async function suggestPassword(length) {
  let characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890!@#$%^&*()-=_+[]{}|;':";

  let password = "";

  for (let i = 0; i < length; i++) {
    let randomIndex = Math.floor(Math.random() * characters.length);
    password += characters[randomIndex];
  }
  return password;
}

document.querySelector("#form")?.addEventListener("submit", (event) => {
  let username = document.querySelector("#username").value.trim();
  let password = document.querySelector("#password").value.trim();
  let retype = document.querySelector("#retypePassword").value.trim();
  let errorSpan = document.querySelector("#formError");

  let errorMessage = "";

  //username validation
  if (username.length < 3) {
    errorMessage += "Username must be at least 3 characters long. ";
  }

  //password length validation
  if (password.length < 6) {
    errorMessage += "Password must be at least 6 characters long. ";
  }

  //password match validation
  if (password !== retype) {
    errorMessage += "Passwords do not match. ";
  }

  //show error or submit
  if (errorMessage) {
    event.preventDefault(); //prevent submission
    errorSpan.textContent = errorMessage;
  } else {
    errorSpan.textContent = "";
  }
});

["username", "password", "retypePassword"].forEach((id) => {
  let input = document.querySelector(`#${id}`);
  if (input) {
    input.addEventListener("input", () => {
      document.querySelector("#formError").textContent = "";
    });
  }
});
