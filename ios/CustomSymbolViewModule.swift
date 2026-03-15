import ExpoModulesCore

public class CustomSymbolViewModule: Module {
  public func definition() -> ModuleDefinition {
    Name("CustomSymbolView")

    View(CustomSymbolView.self) {
      Prop("name") { (view, name: String) in
        view.name = name
      }

      Prop("type") { (view, type: CustomSymbolType?) in
        view.symbolType = type ?? .monochrome
      }

      Prop("scale") { (view, scale: CustomSymbolScale?) in
        view.scale = scale?.imageSymbolScale() ?? .unspecified
      }

      Prop("tintColor") { (view, color: UIColor?) in
        view.tint = color
      }

      Prop("weight") { (view, weight: CustomSymbolWeight?) in
        view.weight = weight?.imageSymbolWeight() ?? .regular
      }

      Prop("colors") { (view, color: [UIColor]?) in
        view.palette = color ?? []
      }

      Prop("resizeMode") { (view, resizeMode: CustomSymbolContentMode?) in
        view.imageContentMode = resizeMode?.toContentMode() ?? .scaleAspectFit
      }

      OnViewDidUpdateProps { view in
        view.reloadSymbol()
      }
    }
  }
}
