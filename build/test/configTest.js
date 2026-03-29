"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const assert = require("assert");
const configuration_1 = require("../model/configuration");
const path = require("path");
const fs = require("fs");
describe("Config", () => {
    console.log("Config Test...");
    let testConfig = {
        "testTab1": {
            labelThunk: () => "Test Tab 1",
            items: {
                "testTab1Item1": {
                    labelThunk: () => "Test Tab1 Item1",
                    type: configuration_1.ConfigItemType.Text,
                    value: "Item1 Value",
                },
                "testTab1Item2": {
                    labelThunk: () => "Test Tab1 Item2",
                    type: configuration_1.ConfigItemType.Text,
                    value: "Item2 Value"
                }
            }
        },
        "testTab2": {
            labelThunk: () => "Test Tab 2",
            items: {
                "testTab2Item1": {
                    labelThunk: () => "Test Tab2 Item1",
                    type: configuration_1.ConfigItemType.Slide,
                    value: 40,
                }
            }
        }
    };
    let testConfigFilePath = path.join(__dirname, "./test_config.json");
    describe("#lazyLoadLabel", () => {
        configuration_1.ConfigurationUtil.completeLabel(testConfig);
        assert.equal(testConfig["testTab1"].label, "Test Tab 1");
        assert.equal(testConfig["testTab1"].items["testTab1Item1"].label, "Test Tab1 Item1");
        assert.equal(testConfig["testTab1"].items["testTab1Item2"].label, "Test Tab1 Item2");
        assert.equal(testConfig["testTab2"].label, "Test Tab 2");
        assert.equal(testConfig["testTab2"].items["testTab2Item1"].label, "Test Tab2 Item1");
    });
    describe("#Save", () => {
        assert(configuration_1.ConfigurationUtil.saveConfigToPath(testConfigFilePath, testConfig));
        assert(fs.existsSync(testConfigFilePath));
    });
    describe("#Load", () => {
        console.log("initializing loading config test...");
        testConfig["testTab1"].items["testTab1Item1"].value = "";
        testConfig["testTab1"].items["testTab1Item2"].value = "";
        testConfig["testTab2"].items["testTab2Item1"].value = 0;
        assert(configuration_1.ConfigurationUtil.loadConfigFromPath(testConfigFilePath, testConfig));
        assert.strictEqual(testConfig["testTab1"].items["testTab1Item1"].value, "Item1 Value");
        assert.strictEqual(testConfig["testTab1"].items["testTab1Item2"].value, "Item2 Value");
        assert.strictEqual(testConfig["testTab2"].items["testTab2Item1"].value, 40);
    });
    if (fs.existsSync(testConfigFilePath)) {
        console.log("config test clear work");
        fs.unlinkSync(testConfigFilePath);
        console.log("config test clear work done!");
    }
});
//# sourceMappingURL=configTest.js.map