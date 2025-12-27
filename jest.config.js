module.exports = {
    preset: "jest-expo",
    transformIgnorePatterns: [
        "node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|firebase|@react-native-firebase|@react-native-async-storage)"
    ],
    reporters: [
        "default",
        ["jest-html-reporter", {
            "pageTitle": "Therapy App Test Report",
            "outputPath": "./test-report.html"
        }]
    ],
    setupFiles: ["./jest.setup.js"]
};
