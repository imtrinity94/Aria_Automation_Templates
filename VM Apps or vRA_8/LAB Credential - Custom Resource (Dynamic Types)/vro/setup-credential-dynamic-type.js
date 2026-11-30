// One-time setup for the Custom.LAB.Credential custom resource.
// Run once in Orchestrator (for example as a scriptable task or a temporary action) after
// importing the com.sandbox.credential package. Safe to run again: it only creates what is missing.

var STORE_PATH = "LAB/Credentials";
var STORE_NAME = "LAB_CredentialStore";
var NAMESPACE = "Sandbox";
var TYPE = "Credential";
var MODULE = "com.sandbox.credential/";
var PROPERTIES = ["username", "system", "owner", "description", "createdAt", "updatedAt", "passwordRotatedAt", "revealedPassword"];
var result = [];

// 1. Configuration element that stores the credentials
var store = null;
var category = Server.getConfigurationElementCategoryWithPath(STORE_PATH);
if (category) {
    var elements = category.configurationElements;
    for (var i = 0; i < elements.length; i++) {
        if (elements[i].name == STORE_NAME) {
            store = elements[i];
        }
    }
}
if (!store) {
    store = Server.createConfigurationElement(STORE_PATH, STORE_NAME);
    result.push("Created configuration element " + STORE_PATH + "/" + STORE_NAME);
} else {
    result.push("Configuration element " + STORE_PATH + "/" + STORE_NAME + " already exists");
}

// 2. Dynamic Types namespace and type
if (!DynamicTypesManager.getNamespace(NAMESPACE)) {
    DynamicTypesManager.defineNamespace(NAMESPACE);
    result.push("Defined namespace " + NAMESPACE);
}
if (!DynamicTypesManager.getType(NAMESPACE, TYPE)) {
    DynamicTypesManager.defineType(NAMESPACE, TYPE, "Library/Dynamic Types/item-16x16.png", PROPERTIES, null);
    result.push("Defined type " + NAMESPACE + "." + TYPE);
} else {
    result.push("Type " + NAMESPACE + "." + TYPE + " already exists");
}

// 3. Bind the finder actions from the package
DynamicTypesManager.bindTypeFinderMethods(NAMESPACE, TYPE,
    MODULE + "findCredentialById",
    MODULE + "findAllCredentials",
    MODULE + "hasCredentialChildren",
    MODULE + "findCredentialRelation");
result.push("Bound finder actions from " + MODULE);

System.log(result.join("\n"));
return result.join("\n");
