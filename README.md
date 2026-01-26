This is a new [**React Native**](https://reactnative.dev) project, bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

# Running the app
## 1. Install dependencies
Run the following command to install dependencies:

```sh
# Using npm
npm install

# OR using Yarn
yarn install
```

## 2. Start the dev server
First, you will need to run dev server, the JavaScript build tool for React Native.

To start the dev server, run the following command from the root of the project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## 3. Build and run your app

### Run Android app

With dev server running, open a new terminal window/pane from the root of the project, and use one of the following commands to build and run your Android app:

First update the gradle dependencies by going to the `android/` folder and running:
```sh
cd android/
./gradlew clean
cd ..
```

Then run below one of the below commands from the root of the project:
```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### Run iOS app

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

First, install CocoaPods dependencies by running below command from the `ios/` folder. For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
cd ios/
pod install
cd ..
```

Then navigate to the root of the project and run below command to build and run your iOS app:

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see the app running in the Android Emulator, iOS Simulator, or in the connected device.

This is one way to run the app — you can also build it directly from Android Studio or Xcode.

# Building the app bundle

## Assemble Android .apk bundle
Run one of the following commands to build the Android .apk bundle based on the release configuration:

```sh
cd android/

# Release build
./gradlew assembleRelease

# Debug build
./gradlew assembleDebug
```

Output .apk bundle will be located in `android/app/build/outputs/apk/release` or `android/app/build/outputs/apk/debug` depending on the build type.

## Install iOS app with release configuration
We can install the iOS app with release configuration by using the Xcode. 

Open the project in Xcode
- Open Xcode
- Go to File -> Open
- Select the `ios/MedTrack.xcworkspace` file. Please note that do not open the `ios/MedTrack.xcodeproj` file.

Select the run configuration 
- Go to Product -> Scheme -> Edit Scheme
- Make sure `MedTrack` is selected in the top left corner
- Select `Run` in the left sidebar
- Change the Build Configuration to `Release` in the info tab
- Uncheck `Debug executable`
- Now close the window and run the app

## Install iOS app with debug configuration
Follow the steps above and change the Build Configuration to `Debug` in the info tab and check the `Debug executable` checkbox.

## Troubleshooting
### 1. Untrusted development certificate
If you see untrusted development certificate error while running the app, follow the steps showing in the error popup.
