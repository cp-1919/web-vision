extends Sprite3D

var image: Image
var camera_callback = JavaScriptBridge.create_callback(update_camera)

func _ready() -> void:
	# set callback func
	image = Image.new()
	JavaScriptBridge.get_interface('window').camera_callback = camera_callback
	
	
func update_camera(args) -> void:
	var img_byte = Marshalls.base64_to_raw(args[0])
	if img_byte:
		image.load_webp_from_buffer(
			img_byte
		)
		texture = ImageTexture.create_from_image(image)
