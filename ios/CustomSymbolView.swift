import ExpoModulesCore

class CustomSymbolView: ExpoView {
  let imageView = UIImageView()

  // MARK: Properties
  var name: String = ""
  var weight: UIImage.SymbolWeight = .unspecified
  var scale: UIImage.SymbolScale = .default
  var imageContentMode: UIView.ContentMode = .scaleAspectFit
  var symbolType: CustomSymbolType = .monochrome
  var tint: UIColor?
  var palette = [UIColor]()

  required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    addSubview(imageView)
  }

  override func layoutSubviews() {
    imageView.frame = bounds
  }

  func reloadSymbol() {
    guard let image = UIImage(named: name) else {
      return
    }
    imageView.image = image
    imageView.contentMode = imageContentMode
    imageView.preferredSymbolConfiguration = getSymbolConfig()

    if let tint {
      if symbolType != .hierarchical {
        imageView.image = image.withTintColor(tint, renderingMode: .alwaysOriginal)
      }
    }
  }

  private func getSymbolConfig() -> UIImage.SymbolConfiguration {
    var config = UIImage.SymbolConfiguration(pointSize: UIFont.systemFontSize, weight: weight, scale: scale)

    switch symbolType {
    case .monochrome:
      if #available(iOS 16.0, *) {
        config = config.applying(UIImage.SymbolConfiguration.preferringMonochrome())
      }
    case .hierarchical:
      config = config.applying(UIImage.SymbolConfiguration(hierarchicalColor: tint ?? .systemBlue))
    case .palette:
      if palette.count > 1 {
        config = config.applying(UIImage.SymbolConfiguration(paletteColors: palette))
      }
    case .multicolor:
      config = config.applying(UIImage.SymbolConfiguration.preferringMulticolor())
    }

    return config
  }
}
