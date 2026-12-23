// swift-tools-version: 5.9
// The package name must stay "FigoailabsFigochatCapacitor": the Capacitor CLI derives it from the npm name.
import PackageDescription

let package = Package(
    name: "FigoailabsFigochatCapacitor",
    platforms: [.iOS(.v16)],
    products: [
        .library(name: "FigoailabsFigochatCapacitor", targets: ["FigoChatPlugin"]),
    ],
    dependencies: [
        .package(url: "https://github.com/ionic-team/capacitor-swift-pm.git", from: "8.0.0"),
        .package(url: "https://github.com/figoailabs/figochat-ios.git", from: "2.4.1"),
    ],
    targets: [
        .target(
            name: "FigoChatPlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-swift-pm"),
                .product(name: "Cordova", package: "capacitor-swift-pm"),
                .product(name: "FigoChat", package: "figochat-ios"),
            ],
            path: "ios/Sources/FigoChatPlugin"
        ),
    ]
)
